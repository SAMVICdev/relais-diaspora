<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\MissionStep;
use App\Models\StepProof;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProofController extends Controller
{
    public function store(Request $request, Mission $mission, MissionStep $step): JsonResponse
    {
        $user = $request->user();
        $isProvider = $mission->offers()->where('provider_id', $user->id)->exists();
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

        $proof = StepProof::query()->create([
            'step_id' => $step->id,
            'uploaded_by' => $user->id,
            'file_path' => $path,
            'mime_type' => $data['proof']->getMimeType(),
        ]);

        return response()->json(['data' => $proof], 201);
    }
}
