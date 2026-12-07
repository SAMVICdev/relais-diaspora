<?php

declare(strict_types=1);

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Enums\UserRole;
use App\Models\ContactAlert;
use App\Models\Mission;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('enregistre une alerte et un strike quand un message est bloque', function (): void {
    $user = User::query()->create([
        'name' => 'Plaideur',
        'email' => 'plaideur@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/v1/missions', [
            'mission_type' => 'ERRANDS',
            'title' => 'Course',
            'description' => 'Appelle-moi au 90 12 34 56 pour confirmer.',
            'amount_xof' => 5000,
        ])->assertUnprocessable();

    expect(ContactAlert::query()->where('user_id', $user->id)->count())->toBe(1)
        ->and($user->fresh()->strike_count)->toBe(1);
});

it('restreint le compte apres 3 detections sur 7 jours', function (): void {
    config()->set('moderation.strikes_threshold', 3);
    config()->set('moderation.strikes_window_days', 7);

    $user = User::query()->create([
        'name' => 'Recidiviste',
        'email' => 'recidiviste@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    foreach (range(1, 3) as $i) {
        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/missions', [
                'mission_type' => 'ERRANDS',
                'title' => "Course {$i}",
                'description' => 'Mon whatsapp est dans la description.',
                'amount_xof' => 5000,
            ])->assertUnprocessable();
    }

    expect($user->fresh()->is_restricted)->toBeTrue()
        ->and(ContactAlert::query()->where('user_id', $user->id)->count())->toBe(3);
});

it('permet a un administrateur de lister les alertes', function (): void {
    $admin = User::query()->create([
        'name' => 'Admin Alertes',
        'email' => 'admin-alertes@example.com',
        'password' => 'secret1234',
        'role' => UserRole::ADMIN,
    ]);
    $user = User::query()->create([
        'name' => 'Plaideur 2',
        'email' => 'plaideur2@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/v1/missions', [
            'mission_type' => 'ERRANDS',
            'title' => 'Course',
            'description' => 'Ecris-moi : contact@exemple.com',
            'amount_xof' => 5000,
        ])->assertUnprocessable();

    $this->actingAs($admin, 'sanctum')
        ->getJson('/api/v1/admin/alerts')
        ->assertOk()
        ->assertJsonCount(1, 'data.data');
});

it('bloque un numero reconstitue sur plusieurs messages', function (): void {
    $client = User::query()->create([
        'name' => 'Client Split',
        'email' => 'split@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $provider = User::query()->create([
        'name' => 'Provider Split',
        'email' => 'split-provider@example.com',
        'password' => 'secret1234',
        'role' => UserRole::PROVIDER,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Course',
        'description' => 'Test',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 10000,
    ]);
    $offer = Offer::query()->create([
        'mission_id' => $mission->id,
        'provider_id' => $provider->id,
        'proposed_amount_xof' => 10000,
        'estimated_days' => 1,
        'status' => 'ACCEPTED',
    ]);
    $mission->forceFill(['accepted_offer_id' => $offer->id])->save();

    $this->actingAs($client, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/messages", ['body' => 'Mon numero est 90'])
        ->assertCreated();

    $this->actingAs($client, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/messages", ['body' => '12 34 56 stp'])
        ->assertUnprocessable();

    expect(ContactAlert::query()->where('user_id', $client->id)->where('context', 'split_message')->count())->toBe(1);
});

it('n alerte pas les comptes propres', function (): void {
    $user = User::query()->create([
        'name' => 'Client propre',
        'email' => 'propre@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/v1/missions', [
            'mission_type' => 'ERRANDS',
            'title' => 'Course supermarche',
            'description' => 'Budget 15000 FCFA, 2 sacs de riz et huile.',
            'amount_xof' => 15000,
        ])->assertCreated();

    expect(ContactAlert::query()->count())->toBe(0)
        ->and($user->fresh()->strike_count)->toBe(0);
});
