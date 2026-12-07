<?php

declare(strict_types=1);

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Enums\UserRole;
use App\Models\Mission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('refuse un jeton audio a un utilisateur externe', function (): void {
    config()->set('services.livekit.api_key', 'test-key');
    config()->set('services.livekit.api_secret', 'test-secret');

    $owner = User::query()->create([
        'name' => 'Client',
        'email' => 'owner-call@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $outsider = User::query()->create([
        'name' => 'Externe',
        'email' => 'outside-call@example.com',
        'password' => 'secret1234',
        'role' => UserRole::PROVIDER,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $owner->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Mission audio',
        'description' => 'Test appel',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 10000,
    ]);

    $this->actingAs($outsider, 'sanctum')
        ->postJson('/api/v1/missions/'.$mission->id.'/calls/token')
        ->assertForbidden();
});

it('genere un jeton jwt livekit pour le client participant', function (): void {
    config()->set('services.livekit.api_key', 'test-key');
    config()->set('services.livekit.api_secret', 'test-secret');
    config()->set('services.livekit.url', 'ws://localhost:7880');

    $client = User::query()->create([
        'name' => 'Client',
        'email' => 'client-call@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Mission audio',
        'description' => 'Test appel',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 10000,
    ]);

    $response = $this->actingAs($client, 'sanctum')
        ->postJson('/api/v1/missions/'.$mission->id.'/calls/token')
        ->assertOk()
        ->assertJsonStructure([
            'room_name',
            'livekit_token',
            'livekit_url',
            'expires_at',
        ]);

    expect(substr_count((string) $response->json('livekit_token'), '.') + 1)->toBe(3);
});
