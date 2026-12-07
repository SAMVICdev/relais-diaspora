<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\EscrowPayment;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class SimulatePaymentWebhook extends Command
{
    protected $signature = 'payments:simulate
        {escrow : ID du sequestre (escrow_payments.id)}
        {--event=release : evenements webhook : release ou refund}
        {--amount= : montant en FCFA (defaut : montant du sequestre)}
        {--provider-ref= : reference fournisseur (defaut : generee)}
        {--bad-signature : envoie une signature invalide (echec)}
        {--delay=0 : delai en secondes avant chaque envoi (retard)}
        {--repeat=1 : nombre d envois (rejeu/idempotence)}';

    protected $description = 'Simule les webhooks du prestataire de paiement (succès, échec, retard, rejeu). Aucun argent réel n est déplacé.';

    public function handle(): int
    {
        $escrow = EscrowPayment::query()->with('mission')->find($this->argument('escrow'));
        if (! $escrow) {
            $this->error('Sequestre introuvable.');

            return self::FAILURE;
        }

        $secret = (string) config('services.payment_webhook.secret');
        if ($secret === '') {
            $this->error('PAYMENT_WEBHOOK_SECRET n est pas configure.');

            return self::FAILURE;
        }

        $event = strtoupper((string) $this->option('event'));
        if (! in_array($event, ['RELEASE', 'REFUND'], true)) {
            $this->error('Evenement invalide : utilisez release ou refund.');

            return self::FAILURE;
        }

        $payload = [
            'escrow_payment_id' => (string) $escrow->id,
            'mission_id' => (string) $escrow->mission_id,
            'event_type' => $event,
            'amount_xof' => (int) ($this->option('amount') ?: $escrow->amount_xof),
            'provider_ref' => (string) ($this->option('provider-ref') ?: 'sim-'.Str::lower(Str::random(12))),
        ];
        $rawBody = (string) json_encode($payload);
        $timestamp = (string) now()->getTimestamp();
        $signature = $this->option('bad-signature')
            ? hash_hmac('sha256', $timestamp.'.'.$rawBody, 'mauvaise-cle')
            : hash_hmac('sha256', $timestamp.'.'.$rawBody, $secret);
        $idempotencyKey = 'sim-'.Str::uuid()->toString();

        $url = rtrim((string) config('app.url'), '/').'/api/v1/webhooks/payment';
        $repeat = max(1, (int) $this->option('repeat'));
        $delay = max(0, (int) $this->option('delay'));

        for ($i = 1; $i <= $repeat; $i++) {
            if ($delay > 0) {
                $this->info("Envoi {$i}/{$repeat} dans {$delay}s...");
                sleep($delay);
            }

            $response = Http::withHeaders([
                'X-Timestamp' => $timestamp,
                'X-Signature-HMAC' => $signature,
                'Idempotency-Key' => $idempotencyKey,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json',
            ])->withBody($rawBody, 'application/json')->post($url);

            $this->line("Envoi {$i}/{$repeat} : HTTP {$response->status()} — ".$response->body());
        }

        return self::SUCCESS;
    }
}
