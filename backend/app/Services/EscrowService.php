<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\EscrowStatus;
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
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing !== null) {
                return $existing;
            }

            $escrow = EscrowPayment::query()->firstOrNew(['mission_id' => $mission->id]);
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

            $existingTx = PaymentTransaction::query()
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existingTx === null) {
                $eventType = $party === 'client'
                    ? PaymentEventType::CONFIRM_CLIENT
                    : PaymentEventType::CONFIRM_PROVIDER;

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
            }

            if ($lockedEscrow->client_confirmed && $lockedEscrow->provider_confirmed && $lockedEscrow->status !== EscrowStatus::RELEASED) {
                $lockedEscrow->status = EscrowStatus::RELEASED;
                $lockedEscrow->save();

                $releaseKey = $lockedEscrow->id.':release';
                if (! PaymentTransaction::query()->where('idempotency_key', $releaseKey)->exists()) {
                    PaymentTransaction::query()->create([
                        'escrow_payment_id' => $lockedEscrow->id,
                        'idempotency_key' => $releaseKey,
                        'event_type' => PaymentEventType::RELEASE,
                        'amount_xof' => $lockedEscrow->amount_xof,
                        'provider_ref' => $providerRef,
                    ]);
                }
            } else {
                if ($lockedEscrow->status === EscrowStatus::HELD && ($lockedEscrow->client_confirmed || $lockedEscrow->provider_confirmed)) {
                    $lockedEscrow->status = EscrowStatus::RELEASE_PENDING;
                }
                $lockedEscrow->save();
            }

            return $lockedEscrow->fresh() ?? $lockedEscrow;
        });
    }
}
