<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Http\Controllers\Controller;
use App\Models\Mission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class HandoverController extends Controller
{
    public function generate(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        if ($mission->client_id !== $user->id) {
            abort(403, 'Seul le client peut generer le code de remise.');
        }
        if (! in_array($mission->status, [MissionStatus::IN_PROGRESS, MissionStatus::PROOF_SUBMITTED], true)) {
            abort(409, 'Le code de remise n est disponible que pendant la mission.');
        }

        $length = (int) config('moderation.handover_code_length', 6);
        $code = str_pad((string) random_int(0, (10 ** $length) - 1), $length, '0', STR_PAD_LEFT);

        $mission->forceFill(['handover_code_hash' => Hash::make($code)])->save();

        return response()->json(['data' => [
            'code' => $code,
            'message' => 'Code a usage unique : transmettez-le au prestataire hors de la plateforme, ne le partagez pas dans le chat.',
        ]], 201);
    }

    public function validate(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $isProvider = $mission->accepted_offer_id !== null
            && $mission->acceptedOffer?->provider_id === $user->id;
        if (! $isProvider) {
            abort(403, 'Seul le prestataire affecte peut valider la remise.');
        }
        if (! in_array($mission->status, [MissionStatus::IN_PROGRESS, MissionStatus::PROOF_SUBMITTED], true)) {
            abort(409, 'La remise ne peut etre validee que pendant la mission.');
        }
        if (! $mission->handover_code_hash) {
            abort(409, 'Aucun code de remise en attente pour cette mission.');
        }

        $data = $request->validate([
            'code' => ['required', 'string', 'regex:/^\d{4,8}$/'],
        ]);

        if (! Hash::check($data['code'], (string) $mission->handover_code_hash)) {
            abort(422, 'Code de remise incorrect.');
        }

        $mission->forceFill([
            'handover_code_hash' => null,
            'status' => MissionStatus::VALIDATED,
        ])->save();

        return response()->json(['data' => [
            'status' => MissionStatus::VALIDATED->value,
            'message' => 'Remise validee. Le paiement peut maintenant etre confirme.',
        ]]);
    }
}
