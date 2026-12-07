<?php

declare(strict_types=1);

use App\Enums\EscrowStatus;
use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Enums\PaymentEventType;
use App\Enums\UserRole;
use App\Models\Mission;
use App\Models\PaymentTransaction;
use App\Models\User;
use App\Services\EscrowService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('bloque les fonds en fcfa de facon idempotente', function (): void {
    $client = User::query()->create([
        'name' => 'Client Test',
        'email' => 'client-escrow@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Achat fournitures',
        'description' => 'Achat au marche local',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 25000,
    ]);

    $service = new EscrowService;

    $tx1 = $service->holdFunds($mission, 25000, 'idem-hold-001', 'ref-001');
    $tx2 = $service->holdFunds($mission, 25000, 'idem-hold-001', 'ref-001');

    expect($tx1->id)->toBe($tx2->id)
        ->and($tx1->event_type)->toBe(PaymentEventType::HOLD)
        ->and(PaymentTransaction::query()->count())->toBe(1)
        ->and($mission->escrowPayment?->status)->toBe(EscrowStatus::HELD)
        ->and($mission->escrowPayment?->amount_xof)->toBe(25000);
});

it('libere les fonds uniquement apres double confirmation client et prestataire', function (): void {
    $client = User::query()->create([
        'name' => 'Client Double',
        'email' => 'client-double@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Mission double confirmation',
        'description' => 'Verification finale',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 40000,
    ]);

    $service = new EscrowService;
    $service->holdFunds($mission, 40000, 'idem-hold-002');
    $escrow = $mission->escrowPayment()->firstOrFail();

    $afterClient = $service->confirmRelease($escrow, 'client', 'idem-client-002');
    expect($afterClient->client_confirmed)->toBeTrue()
        ->and($afterClient->provider_confirmed)->toBeFalse()
        ->and($afterClient->status)->toBe(EscrowStatus::RELEASE_PENDING);

    $afterProvider = $service->confirmRelease($afterClient, 'provider', 'idem-provider-002');
    expect($afterProvider->client_confirmed)->toBeTrue()
        ->and($afterProvider->provider_confirmed)->toBeTrue()
        ->and($afterProvider->status)->toBe(EscrowStatus::RELEASE_PENDING)
        ->and(PaymentTransaction::query()->where('event_type', PaymentEventType::RELEASE)->exists())->toBeFalse();
});
