<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\MissionStep;
use App\Models\StepProof;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProofController extends Controller
{
    public function store(Request $request, Mission $mission, MissionStep $step): JsonResponse
    {
        $user = $request->user();
        $isProvider = $mission->acceptedOffer?->provider_id === $user->id;
        if (! $isProvider) {
            abort(403, 'Seul le prestataire affecte peut deposer une preuve.');
        }
        if ($step->mission_id !== $mission->id) {
            abort(404, 'Etape introuvable pour cette mission.');
        }

        $data = $request->validate([
            'proof' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:10240'],
        ]);

        $path = $data['proof']->store('proofs', 'private');
        $mimeType = $data['proof']->getMimeType();

        $proof = DB::transaction(function () use ($step, $user, $path, $mimeType): StepProof {
            $proof = StepProof::query()->create([
                'step_id' => $step->id,
                'uploaded_by' => $user->id,
                'file_path' => $path,
                'mime_type' => $mimeType,
            ]);

            $step->forceFill([
                'status' => 'COMPLETED',
                'completed_at' => now(),
            ])->save();

            if ($step->mission?->status === MissionStatus::IN_PROGRESS) {
                $step->mission->forceFill(['status' => MissionStatus::PROOF_SUBMITTED])->save();
            }

            return $proof;
        });

        return response()->json(['data' => $proof], 201);
    }
}
