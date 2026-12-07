<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

function makeUser(string $email, UserRole $role = UserRole::CLIENT): User
{
    return User::query()->create([
        'name' => 'Utilisateur',
        'email' => $email,
        'password' => 'secret1234',
        'role' => $role,
    ]);
}

it('permet a un utilisateur de candidater comme intervenant avec une piece fictive', function (): void {
    Storage::fake('private');
    $user = makeUser('candidat@example.com');

    $this->actingAs($user, 'sanctum')
        ->postJson('/api/v1/providers/apply', [
            'id_document' => UploadedFile::fake()->create('piece.pdf', 100, 'application/pdf'),
        ])
        ->assertCreated()
        ->assertJsonPath('data.provider_status', 'PENDING');

    $fresh = $user->fresh();
    expect($fresh->provider_status)->toBe('PENDING')
        ->and($fresh->id_document_path)->not->toBeNull()
        ->and($fresh->role)->toBe(UserRole::CLIENT);
});

it('reserve la validation des candidatures aux administrateurs', function (): void {
    Storage::fake('private');
    $candidat = makeUser('candidat2@example.com');
    $admin = makeUser('admin@example.com', UserRole::ADMIN);
    $client = makeUser('client3@example.com');

    $this->actingAs($candidat, 'sanctum')
        ->postJson('/api/v1/providers/apply', [
            'id_document' => UploadedFile::fake()->create('piece.pdf', 100, 'application/pdf'),
        ])->assertCreated();

    $this->actingAs($client, 'sanctum')
        ->getJson('/api/v1/admin/provider-applications')
        ->assertForbidden();

    $this->actingAs($admin, 'sanctum')
        ->getJson('/api/v1/admin/provider-applications')
        ->assertOk()
        ->assertJsonCount(1, 'data.data');

    $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/users/{$candidat->id}/provider/validate")
        ->assertOk()
        ->assertJsonPath('data.role', UserRole::PROVIDER->value)
        ->assertJsonPath('data.provider_status', 'VALIDATED');

    expect($candidat->fresh()->role)->toBe(UserRole::PROVIDER)
        ->and($candidat->fresh()->provider_status)->toBe('VALIDATED');
});

it('permet a un administrateur de rejeter une candidature', function (): void {
    Storage::fake('private');
    $candidat = makeUser('candidat4@example.com');
    $admin = makeUser('admin4@example.com', UserRole::ADMIN);

    $this->actingAs($candidat, 'sanctum')
        ->postJson('/api/v1/providers/apply', [
            'id_document' => UploadedFile::fake()->create('piece.pdf', 100, 'application/pdf'),
        ])->assertCreated();

    $this->actingAs($admin, 'sanctum')
        ->postJson("/api/v1/admin/users/{$candidat->id}/provider/reject")
        ->assertOk()
        ->assertJsonPath('data.provider_status', 'REJECTED');

    expect($candidat->fresh()->provider_status)->toBe('REJECTED')
        ->and($candidat->fresh()->id_document_path)->toBeNull();
});
