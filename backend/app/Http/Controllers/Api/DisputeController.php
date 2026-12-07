<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\DisputeStatus;
use App\Enums\EscrowStatus;
use App\Enums\MissionStatus;
use App\Enums\PaymentEventType;
use App\Http\Controllers\Controller;
use App\Models\Dispute;
use App\Models\Mission;
use App\Models\PaymentTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DisputeController extends Controller
{
    public function open(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $isParticipant = $mission->client_id === $user->id
            || $mission->acceptedOffer?->provider_id === $user->id;
        if (! $isParticipant) {
            abort(403, 'Acces interdit.');
        }

        $data = $request->validate(['reason' => ['required', 'string', 'max:5000']]);
        $dispute = DB::transaction(function () use ($data, $mission, $user): Dispute {
            $lockedMission = Mission::query()->lockForUpdate()->findOrFail($mission->id);
            $escrow = $lockedMission->escrowPayment()->lockForUpdate()->first();
            if (! $escrow || ! in_array($escrow->status, [EscrowStatus::HELD, EscrowStatus::RELEASE_PENDING], true)) {
                abort(409, 'Un litige ne peut etre ouvert que sur un sequestre actif.');
            }
            if ($lockedMission->disputes()->where('status', DisputeStatus::OPEN->value)->exists()) {
                abort(409, 'Un litige est deja ouvert pour cette mission.');
            }

            $dispute = Dispute::query()->create([
                'mission_id' => $lockedMission->id,
                'opened_by' => $user->id,
                'reason' => $data['reason'],
                'status' => DisputeStatus::OPEN,
            ]);
            $escrow->update(['status' => EscrowStatus::CLOSED]);
            $lockedMission->update(['status' => MissionStatus::DISPUTED]);

            return $dispute;
        });

        return response()->json(['data' => $dispute], 201);
    }

    public function resolve(Request $request, Dispute $dispute): JsonResponse
    {
        if ($request->user()->role->value !== 'ADMIN') {
            abort(403, 'Seul un responsable peut arbitre un litige.');
        }

        $idempotencyKey = $request->header('Idempotency-Key');
        if (! $idempotencyKey || strlen($idempotencyKey) < 8 || strlen($idempotencyKey) > 128) {
            abort(422, 'Un header Idempotency-Key de 8 a 128 caracteres est requis.');
        }

        $data = $request->validate([
            'decision' => ['required', Rule::in(['RELEASE', 'REFUND'])],
            'resolution_summary' => ['required', 'string', 'max:5000'],
        ]);

        $resolved = DB::transaction(function () use ($data, $dispute, $idempotencyKey, $request): Dispute {
            $lockedDispute = Dispute::query()->lockForUpdate()->findOrFail($dispute->id);
            $existing = PaymentTransaction::query()
                ->lockForUpdate()
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing) {
                if (
                    $existing->dispute_id !== $lockedDispute->id
                    || $existing->actor_id !== $request->user()->id
                    || $existing->decision !== $data['decision']
                    || $lockedDispute->resolution_summary !== $data['resolution_summary']
                ) {
                    abort(409, 'La cle d idempotence correspond a une autre decision.');
                }

                return $lockedDispute;
            }

            if ($lockedDispute->status !== DisputeStatus::OPEN) {
                abort(409, 'Ce litige a deja ete resolu.');
            }

            $mission = $lockedDispute->mission()->lockForUpdate()->firstOrFail();
            $escrow = $mission->escrowPayment()->lockForUpdate()->first();
            if (! $escrow || $escrow->status !== EscrowStatus::CLOSED) {
                abort(409, 'Le sequestre du litige n est pas en arbitrage.');
            }

            $lockedDispute->update([
                'resolver_id' => $request->user()->id,
                'status' => $data['decision'] === 'RELEASE'
                    ? DisputeStatus::RESOLVED_RELEASE
                    : DisputeStatus::RESOLVED_REFUND,
                'resolution_summary' => $data['resolution_summary'],
                'resolved_at' => now(),
            ]);

            $escrow->update([
                'status' => $data['decision'] === 'RELEASE'
                    ? EscrowStatus::RELEASED
                    : EscrowStatus::REFUNDED,
            ]);
            $mission->update(['status' => MissionStatus::CLOSED]);
            PaymentTransaction::query()->create([
                'escrow_payment_id' => $escrow->id,
                'dispute_id' => $lockedDispute->id,
                'actor_id' => $request->user()->id,
                'idempotency_key' => $idempotencyKey,
                'event_type' => PaymentEventType::DISPUTE_DECISION,
                'decision' => $data['decision'],
                'amount_xof' => $escrow->amount_xof,
            ]);

            return $lockedDispute;
        });

        return response()->json(['data' => $resolved->fresh()]);
    }
}
