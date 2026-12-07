<?php

declare(strict_types=1);

use App\Enums\EscrowStatus;
use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Enums\UserRole;
use App\Models\EscrowPayment;
use App\Models\Mission;
use App\Models\MissionStep;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

function makeAssignedMission(): array
{
    $client = User::query()->create([
        'name' => 'Client Mission',
        'email' => 'client-mission@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);
    $provider = User::query()->create([
        'name' => 'Provider Mission',
        'email' => 'provider-mission@example.com',
        'password' => 'secret1234',
        'role' => UserRole::PROVIDER,
    ]);
    $mission = Mission::query()->create([
        'client_id' => $client->id,
        'mission_type' => MissionType::ERRANDS,
        'title' => 'Courses Lomé',
        'description' => 'Acheter des provisions',
        'status' => MissionStatus::IN_PROGRESS,
        'amount_xof' => 25000,
    ]);
    $offer = Offer::query()->create([
        'mission_id' => $mission->id,
        'provider_id' => $provider->id,
        'proposed_amount_xof' => 25000,
        'estimated_days' => 2,
        'status' => 'ACCEPTED',
    ]);
    $mission->forceFill(['accepted_offer_id' => $offer->id])->save();
    $escrow = EscrowPayment::query()->create([
        'mission_id' => $mission->id,
        'status' => EscrowStatus::HELD,
        'amount_xof' => 25000,
        'client_confirmed' => false,
        'provider_confirmed' => false,
    ]);

    return [$client->fresh(), $provider->fresh(), $mission->fresh(), $escrow->fresh()];
}

it('permet au prestataire de declarer une etape et au client non', function (): void {
    [$client, $provider, $mission] = makeAssignedMission();

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/steps", ['label' => 'Achat du marché'])
        ->assertCreated()
        ->assertJsonPath('data.label', 'Achat du marché');

    expect(MissionStep::query()->where('mission_id', $mission->id)->count())->toBe(1);

    $this->actingAs($client, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/steps", ['label' => 'Étape client'])
        ->assertForbidden();
});

it('marque l etape terminee et la mission en preuve deposee apres upload', function (): void {
    Storage::fake('private');
    [, $provider, $mission] = makeAssignedMission();
    $step = MissionStep::query()->create([
        'mission_id' => $mission->id,
        'step_order' => 1,
        'label' => 'Livraison',
        'status' => 'PENDING',
    ]);

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/steps/{$step->id}/proofs", [
            'proof' => UploadedFile::fake()->image('recu.jpg'),
        ])
        ->assertCreated();

    expect($step->fresh()->status)->toBe('COMPLETED')
        ->and($step->fresh()->completed_at)->not->toBeNull()
        ->and($mission->fresh()->status)->toBe(MissionStatus::PROOF_SUBMITTED);
});

it('exige la validation de la remise avant la confirmation du paiement', function (): void {
    [$client, $provider, $mission] = makeAssignedMission();

    $this->actingAs($client, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/payments/confirm", [], [
            'Idempotency-Key' => 'confirm-avant-remise',
        ])->assertConflict();
});

it('valide le code de remise une seule fois puis clot la mission au versement', function (): void {
    [$client, $provider, $mission, $escrow] = makeAssignedMission();

    $generate = $this->actingAs($client, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/handover-code")
        ->assertCreated();
    $code = (string) $generate->json('data.code');
    expect($code)->toMatch('/^\d{6}$/');
    expect($mission->fresh()->handover_code_hash)->not->toBeNull();

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/handover/validate", ['code' => '000000'])
        ->assertUnprocessable();

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/handover/validate", ['code' => $code])
        ->assertOk()
        ->assertJsonPath('data.status', MissionStatus::VALIDATED->value);

    expect($mission->fresh()->handover_code_hash)->toBeNull();

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/handover/validate", ['code' => $code])
        ->assertConflict();

    $this->actingAs($client, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/payments/confirm", [], [
            'Idempotency-Key' => 'confirm-client-remise',
        ])->assertOk();

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/payments/confirm", [], [
            'Idempotency-Key' => 'confirm-provider-remise',
        ])->assertOk();

    expect($escrow->fresh()->status->value)->toBe(EscrowStatus::RELEASE_PENDING->value);
});

it('accepte un compte rendu du prestataire', function (): void {
    [, $provider, $mission] = makeAssignedMission();

    $this->actingAs($provider, 'sanctum')
        ->postJson("/api/v1/missions/{$mission->id}/report", [
            'report' => 'Courses effectuees, recu photo depose.',
        ])
        ->assertOk()
        ->assertJsonPath('data.report', 'Courses effectuees, recu photo depose.');
});
