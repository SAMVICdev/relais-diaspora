<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('does not allow public registration to assign privileged roles or expose contact details', function (): void {
    $response = $this->postJson('/api/v1/auth/register', [
        'name' => 'Nouveau compte',
        'display_name' => 'Relais 7',
        'email' => 'nouveau@example.com',
        'password' => 'secret1234',
        'role' => 'ADMIN',
    ])->assertCreated()
        ->assertJsonPath('data.user.role', UserRole::CLIENT->value)
        ->assertJsonPath('data.user.display_name', 'Relais 7')
        ->assertJsonMissingPath('data.user.email')
        ->assertJsonMissingPath('data.user.name');

    expect(User::query()->where('email', 'nouveau@example.com')->firstOrFail()->role)
        ->toBe(UserRole::CLIENT);
});
