<?php

declare(strict_types=1);

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Enums\UserRole;
use App\Models\EscrowPayment;
use App\Models\Mission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

function makeEscrowForSimulator(int $amount = 15000): EscrowPayment
{
    $client = User::query()->create([
        'name' => 'Client Sim',
        'email' => 'client-sim-'.fake()->unique()->numberBetween(1, 999999).'@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Mission simulateur',
        'description' => 'Test',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => $amount,
    ]);

    return EscrowPayment::query()->create([
        'mission_id' => $mission->id,
        'status' => 'HELD',
        'amount_xof' => $amount,
    ]);
}

it('envoie un webhook signe et peut le rejouer', function (): void {
    config()->set('services.payment_webhook.secret', 'sim-secret');
    config()->set('app.url', 'http://diaspora.test');
    Http::fake(['*' => Http::response(['acknowledged' => true], 200)]);

    $escrow = makeEscrowForSimulator();

    $this->artisan('payments:simulate', [
        'escrow' => $escrow->id,
        '--event' => 'release',
        '--repeat' => 2,
    ])->assertSuccessful();

    Http::assertSentCount(2);
    Http::assertSent(function ($request): bool {
        return $request->url() === 'http://diaspora.test/api/v1/webhooks/payment'
            && $request->hasHeader('X-Signature-HMAC')
            && $request->hasHeader('X-Timestamp')
            && $request->hasHeader('Idempotency-Key');
    });
});

it('peut simuler un echec de signature', function (): void {
    config()->set('services.payment_webhook.secret', 'sim-secret');
    config()->set('app.url', 'http://diaspora.test');
    Http::fake(['*' => Http::response(['message' => 'Unauthorized'], 401)]);

    $escrow = makeEscrowForSimulator(8000);

    $this->artisan('payments:simulate', [
        'escrow' => $escrow->id,
        '--event' => 'refund',
        '--bad-signature' => true,
    ])->assertSuccessful();

    Http::assertSentCount(1);
});
