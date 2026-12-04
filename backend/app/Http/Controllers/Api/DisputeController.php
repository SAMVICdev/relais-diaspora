<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\DisputeStatus;
use App\Enums\EscrowStatus;
use App\Http\Controllers\Controller;
use App\Models\Dispute;
use App\Models\Mission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DisputeController extends Controller
{
    public function open(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $isParticipant = $mission->client_id === $user->id
            || $mission->offers()->where('provider_id', $user->id)->exists();
        if (! $isParticipant) {
            abort(403, 'Acces interdit.');
        }

        $data = $request->validate(['reason' => ['required', 'string', 'max:5000']]);
        $dispute = Dispute::query()->create([
            'mission_id' => $mission->id,
            'opened_by' => $user->id,
            'reason' => $data['reason'],
            'status' => DisputeStatus::OPEN,
        ]);

        if ($escrow = $mission->escrowPayment) {
            $escrow->update(['status' => EscrowStatus::CLOSED]);
        }

        return response()->json(['data' => $dispute], 201);
    }

    public function resolve(Request $request, Dispute $dispute): JsonResponse
    {
        if ($request->user()->role->value !== 'ADMIN') {
            abort(403, 'Seul un responsable peut arbitre un litige.');
        }

        $data = $request->validate([
            'decision' => ['required', Rule::in(['RELEASE', 'REFUND'])],
            'resolution_summary' => ['required', 'string', 'max:5000'],
        ]);

        if ($dispute->status === DisputeStatus::OPEN) {
            $dispute->update([
                'resolver_id' => $request->user()->id,
                'status' => $data['decision'] === 'RELEASE'
                    ? DisputeStatus::RESOLVED_RELEASE
                    : DisputeStatus::RESOLVED_REFUND,
                'resolution_summary' => $data['resolution_summary'],
                'resolved_at' => now(),
            ]);

            if ($escrow = $dispute->mission->escrowPayment) {
                $escrow->update([
                    'status' => $data['decision'] === 'RELEASE'
                        ? EscrowStatus::RELEASED
                        : EscrowStatus::REFUNDED,
                ]);
            }
        }

        return response()->json(['data' => $dispute->fresh()]);
    }
}
