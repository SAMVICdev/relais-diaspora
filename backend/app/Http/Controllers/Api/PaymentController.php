<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Enums\PaymentEventType;
use App\Http\Controllers\Controller;
use App\Models\EscrowPayment;
use App\Models\Mission;
use App\Services\EscrowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    public function confirm(Request $request, Mission $mission): JsonResponse
    {
        $escrow = $mission->escrowPayment;
        if (! $escrow) {
            abort(409, 'Aucun paiement en sequestre pour cette mission.');
        }
        if ($mission->status !== MissionStatus::VALIDATED) {
            abort(409, 'La remise doit etre validee avant la confirmation du paiement.');
        }

        $key = $request->header('Idempotency-Key');
        if (! $key) {
            abort(422, 'Le header Idempotency-Key est requis.');
        }

        $user = $request->user();
        $party = $mission->client_id === $user->id
            ? 'client'
            : (($mission->acceptedOffer?->provider_id === $user->id) ? 'provider' : null);

        if (! $party) {
            abort(403, 'Utilisateur non autorise a confirmer ce paiement.');
        }

        $confirmed = app(EscrowService::class)->confirmRelease($escrow, $party, $key);

        return response()->json([
            'data' => $confirmed->load('transactions'),
        ]);
    }

    public function webhook(Request $request): JsonResponse
    {
        $timestamp = $request->header('X-Timestamp');
        $signature = $request->header('X-Signature-HMAC');
        $idempotencyKey = $request->header('Idempotency-Key');
        $secret = (string) config('services.payment_webhook.secret');

        if (! $timestamp || ! $signature || ! $idempotencyKey || $secret === '') {
            abort(401, 'Signature ou configuration webhook invalide.');
        }

        $epoch = $this->parseTimestamp($timestamp);
        if ($epoch === null || abs(time() - $epoch) > 300) {
            abort(401, 'Horodatage webhook expire ou invalide.');
        }

        $expected = hash_hmac('sha256', $timestamp.'.'.$request->getContent(), $secret);
        if (! hash_equals($expected, $signature)) {
            abort(401, 'Signature HMAC invalide.');
        }

        $data = $request->validate([
            'escrow_payment_id' => ['required', 'uuid', 'exists:escrow_payments,id'],
            'mission_id' => ['required', 'uuid', 'exists:missions,id'],
            'event_type' => ['required', Rule::in(['RELEASE', 'REFUND'])],
            'amount_xof' => ['required', 'integer', 'min:1'],
            'provider_ref' => ['required', 'string', 'max:255'],
        ]);

        $escrow = EscrowPayment::query()->with('mission')->findOrFail($data['escrow_payment_id']);
        if ($escrow->mission_id !== $data['mission_id']) {
            abort(409, 'Les donnees du webhook ne correspondent pas au sequestre.');
        }

        $eventType = PaymentEventType::from($data['event_type']);
        $idempotentReplay = app(EscrowService::class)->processWebhook(
            $escrow,
            $eventType,
            $idempotencyKey,
            $data['amount_xof'],
            $data['provider_ref'],
        );

        return response()->json([
            'acknowledged' => true,
            'idempotent_replay' => $idempotentReplay,
            'escrow_status' => $escrow->fresh()->status->value,
        ]);
    }

    private function parseTimestamp(string $timestamp): ?int
    {
        if (ctype_digit($timestamp)) {
            $epoch = (int) $timestamp;

            return $epoch > 0 ? $epoch : null;
        }

        try {
            return (new \DateTimeImmutable($timestamp))->getTimestamp();
        } catch (\DateMalformedStringException) {
            return null;
        }
    }
}
