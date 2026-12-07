<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\MissionStep;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StepController extends Controller
{
    public function store(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $isProvider = $mission->accepted_offer_id !== null
            && $mission->acceptedOffer?->provider_id === $user->id;
        if (! $isProvider) {
            abort(403, 'Seul le prestataire affecte peut declarer une etape.');
        }
        if (! in_array($mission->status, [MissionStatus::IN_PROGRESS, MissionStatus::PROOF_SUBMITTED], true)) {
            abort(409, 'Les etapes ne peuvent etre declarees que sur une mission en cours.');
        }

        $data = $request->validate([
            'label' => ['required', 'string', 'max:255'],
            'step_order' => ['sometimes', 'integer', 'min:1'],
        ]);

        $step = DB::transaction(function () use ($mission, $data): MissionStep {
            $order = $data['step_order']
                ?? ((int) $mission->steps()->max('step_order')) + 1;

            return MissionStep::query()->create([
                'mission_id' => $mission->id,
                'step_order' => $order,
                'label' => $data['label'],
                'status' => 'PENDING',
            ]);
        });

        return response()->json(['data' => $step], 201);
    }
}
