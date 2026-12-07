<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\EscrowStatus;
use App\Enums\MissionStatus;
use App\Enums\PaymentEventType;
use App\Models\EscrowPayment;
use App\Models\Mission;
use App\Models\PaymentTransaction;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class EscrowService
{
    public function holdFunds(Mission $mission, int $amountXof, string $idempotencyKey, ?string $providerRef = null): PaymentTransaction
    {
        if ($amountXof <= 0) {
            throw new InvalidArgumentException('Le montant en FCFA doit etre strictement positif.');
        }

        return DB::transaction(function () use ($mission, $amountXof, $idempotencyKey, $providerRef): PaymentTransaction {
            $existing = PaymentTransaction::query()
                ->lockForUpdate()
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing !== null) {
                $escrow = EscrowPayment::query()->findOrFail($existing->escrow_payment_id);
                if (
                    $existing->event_type !== PaymentEventType::HOLD
                    || $existing->amount_xof !== $amountXof
                    || $escrow->mission_id !== $mission->id
                ) {
                    abort(409, 'La cle d idempotence est deja utilisee pour une autre operation.');
                }

                return $existing;
            }

            $escrow = EscrowPayment::query()->firstOrNew(['mission_id' => $mission->id]);
            if ($escrow->exists && $escrow->status !== EscrowStatus::PENDING_HOLD) {
                abort(409, 'Le sequestre ne peut plus recevoir de nouveau blocage.');
            }
            $escrow->status = EscrowStatus::HELD;
            $escrow->amount_xof = $amountXof;
            $escrow->client_confirmed = false;
            $escrow->provider_confirmed = false;
            $escrow->save();

            return PaymentTransaction::query()->create([
                'escrow_payment_id' => $escrow->id,
                'idempotency_key' => $idempotencyKey,
                'event_type' => PaymentEventType::HOLD,
                'amount_xof' => $amountXof,
                'provider_ref' => $providerRef,
            ]);
        });
    }

    public function confirmRelease(EscrowPayment $escrow, string $party, string $idempotencyKey, ?string $providerRef = null): EscrowPayment
    {
        if (! in_array($party, ['client', 'provider'], true)) {
            throw new InvalidArgumentException('La partie doit etre client ou provider.');
        }

        return DB::transaction(function () use ($escrow, $party, $idempotencyKey, $providerRef): EscrowPayment {
            $lockedEscrow = EscrowPayment::query()
                ->lockForUpdate()
                ->findOrFail($escrow->id);
            $eventType = $party === 'client'
                ? PaymentEventType::CONFIRM_CLIENT
                : PaymentEventType::CONFIRM_PROVIDER;

            $existingTx = PaymentTransaction::query()
                ->lockForUpdate()
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existingTx !== null) {
                if (
                    $existingTx->escrow_payment_id !== $lockedEscrow->id
                    || $existingTx->event_type !== $eventType
                    || $existingTx->amount_xof !== $lockedEscrow->amount_xof
                ) {
                    abort(409, 'La cle d idempotence est deja utilisee pour une autre operation.');
                }

                return $lockedEscrow;
            }

            if (! in_array($lockedEscrow->status, [EscrowStatus::HELD, EscrowStatus::RELEASE_PENDING], true)) {
                abort(409, 'Le sequestre ne peut pas etre confirme dans son etat actuel.');
            }

            PaymentTransaction::query()->create([
                'escrow_payment_id' => $lockedEscrow->id,
                'idempotency_key' => $idempotencyKey,
                'event_type' => $eventType,
                'amount_xof' => $lockedEscrow->amount_xof,
                'provider_ref' => $providerRef,
            ]);

            if ($party === 'client') {
                $lockedEscrow->client_confirmed = true;
            } else {
                $lockedEscrow->provider_confirmed = true;
            }

            if ($lockedEscrow->client_confirmed || $lockedEscrow->provider_confirmed) {
                $lockedEscrow->status = EscrowStatus::RELEASE_PENDING;
            }
            $lockedEscrow->save();

            return $lockedEscrow->fresh() ?? $lockedEscrow;
        });
    }

    public function processWebhook(
        EscrowPayment $escrow,
        PaymentEventType $eventType,
        string $idempotencyKey,
        int $amountXof,
        string $providerRef,
    ): bool {
        if (! in_array($eventType, [PaymentEventType::RELEASE, PaymentEventType::REFUND], true)) {
            abort(422, 'Type d evenement webhook non autorise.');
        }

        return DB::transaction(function () use ($escrow, $eventType, $idempotencyKey, $amountXof, $providerRef): bool {
            $lockedEscrow = EscrowPayment::query()
                ->lockForUpdate()
                ->findOrFail($escrow->id);
            $existing = PaymentTransaction::query()
                ->lockForUpdate()
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing !== null) {
                if (
                    $existing->escrow_payment_id !== $lockedEscrow->id
                    || $existing->event_type !== $eventType
                    || $existing->amount_xof !== $amountXof
                    || $existing->provider_ref !== $providerRef
                ) {
                    abort(409, 'La cle d idempotence correspond a un evenement different.');
                }

                return true;
            }

            if ($amountXof !== $lockedEscrow->amount_xof) {
                abort(409, 'Le montant webhook ne correspond pas au sequestre.');
            }

            if ($eventType === PaymentEventType::RELEASE) {
                if (
                    $lockedEscrow->status !== EscrowStatus::RELEASE_PENDING
                    || ! $lockedEscrow->client_confirmed
                    || ! $lockedEscrow->provider_confirmed
                ) {
                    abort(409, 'Le versement attend les confirmations des deux participants.');
                }
                $lockedEscrow->status = EscrowStatus::RELEASED;
                $lockedEscrow->mission?->forceFill(['status' => MissionStatus::CLOSED])->save();
            } else {
                if ($lockedEscrow->status !== EscrowStatus::CLOSED) {
                    abort(409, 'Un remboursement exige un litige en cours.');
                }
                $lockedEscrow->status = EscrowStatus::REFUNDED;
            }

            $lockedEscrow->save();
            PaymentTransaction::query()->create([
                'escrow_payment_id' => $lockedEscrow->id,
                'idempotency_key' => $idempotencyKey,
                'event_type' => $eventType,
                'amount_xof' => $amountXof,
                'provider_ref' => $providerRef,
            ]);

            return false;
        });
    }
}
