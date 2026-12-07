<?php

declare(strict_types=1);

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Enums\UserRole;
use App\Models\EscrowPayment;
use App\Models\Mission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('rejette un webhook avec une signature hmac invalide', function (): void {
    config()->set('services.payment_webhook.secret', 'test-webhook-secret');

    $timestamp = (string) time();
    $body = [
        'escrow_payment_id' => '550e8400-e29b-41d4-a716-446655440010',
        'mission_id' => '550e8400-e29b-41d4-a716-446655440001',
        'event_type' => 'RELEASE',
        'amount_xof' => 42000,
        'provider_ref' => 'SIM-PSP-987654',
    ];

    $this->postJson('/api/v1/webhooks/payment', $body, [
        'X-Timestamp' => $timestamp,
        'X-Signature-HMAC' => 'signature-invalide',
        'Idempotency-Key' => 'webhook-invalid-signature',
    ])->assertUnauthorized();
});

it('accepte un webhook valide et rejoue sans double effet', function (): void {
    config()->set('services.payment_webhook.secret', 'test-webhook-secret');

    $client = User::query()->create([
        'name' => 'Client Webhook',
        'email' => 'client-webhook@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Achat',
        'description' => 'Achat teste',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 42000,
    ]);
    $escrow = EscrowPayment::query()->create([
        'mission_id' => $mission->id,
        'status' => 'RELEASE_PENDING',
        'amount_xof' => 42000,
        'client_confirmed' => true,
        'provider_confirmed' => true,
    ]);

    $timestamp = (string) time();
    $body = [
        'escrow_payment_id' => $escrow->id,
        'mission_id' => $mission->id,
        'event_type' => 'RELEASE',
        'amount_xof' => 42000,
        'provider_ref' => 'SIM-PSP-987654',
    ];
    $rawBody = json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $signature = hash_hmac('sha256', $timestamp.'.'.$rawBody, 'test-webhook-secret');
    $headers = [
        'X-Timestamp' => $timestamp,
        'X-Signature-HMAC' => $signature,
        'Idempotency-Key' => 'webhook-valid-release',
    ];

    $this->postJson('/api/v1/webhooks/payment', $body, $headers)
        ->assertOk()
        ->assertJson([
            'acknowledged' => true,
            'idempotent_replay' => false,
            'escrow_status' => 'RELEASED',
        ]);

    $this->postJson('/api/v1/webhooks/payment', $body, $headers)
        ->assertOk()
        ->assertJson([
            'acknowledged' => true,
            'idempotent_replay' => true,
            'escrow_status' => 'RELEASED',
        ]);

    expect($escrow->fresh()->status->value)->toBe('RELEASED');

    $differentEvent = [...$body, 'provider_ref' => 'SIM-PSP-DIFFERENT'];
    $differentRawBody = json_encode($differentEvent, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $differentHeaders = [
        ...$headers,
        'X-Signature-HMAC' => hash_hmac('sha256', $timestamp.'.'.$differentRawBody, 'test-webhook-secret'),
    ];

    $this->postJson('/api/v1/webhooks/payment', $differentEvent, $differentHeaders)
        ->assertConflict();
});

it('refuse la liberation du sequestre avant les confirmations', function (): void {
    config()->set('services.payment_webhook.secret', 'test-webhook-secret');

    $client = User::query()->create([
        'name' => 'Client Webhook',
        'email' => 'client-webhook-pending@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Achat',
        'description' => 'Achat teste',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 42000,
    ]);
    $escrow = EscrowPayment::query()->create([
        'mission_id' => $mission->id,
        'status' => 'HELD',
        'amount_xof' => 42000,
    ]);
    $timestamp = (string) time();
    $body = [
        'escrow_payment_id' => $escrow->id,
        'mission_id' => $mission->id,
        'event_type' => 'RELEASE',
        'amount_xof' => 42000,
        'provider_ref' => 'SIM-PSP-UNCONFIRMED',
    ];
    $rawBody = json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    $this->postJson('/api/v1/webhooks/payment', $body, [
        'X-Timestamp' => $timestamp,
        'X-Signature-HMAC' => hash_hmac('sha256', $timestamp.'.'.$rawBody, 'test-webhook-secret'),
        'Idempotency-Key' => 'webhook-unconfirmed-release',
    ])->assertConflict();

    expect($escrow->fresh()->status->value)->toBe('HELD');
});
