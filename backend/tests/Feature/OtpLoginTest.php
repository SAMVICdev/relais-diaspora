<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('delivre un otp simule et connecte avec le bon code', function (): void {
    $user = User::query()->create([
        'name' => 'Client OTP',
        'email' => 'otp@example.com',
        'password' => 'secret1234',
        'role' => UserRole::CLIENT,
    ]);

    $request = $this->postJson('/api/v1/auth/otp/request', ['email' => 'otp@example.com'])
        ->assertOk()
        ->assertJsonStructure(['data' => ['otp', 'expires_in']]);
    $code = (string) $request->json('data.otp');
    expect($code)->toMatch('/^\d{6}$/');

    $this->postJson('/api/v1/auth/otp/verify', [
        'email' => 'otp@example.com',
        'code' => '000000',
    ])->assertUnprocessable();

    $this->postJson('/api/v1/auth/otp/verify', [
        'email' => 'otp@example.com',
        'code' => $code,
    ])->assertOk()
        ->assertJsonStructure(['data' => ['user', 'token']]);

    // Le code est a usage unique.
    $this->postJson('/api/v1/auth/otp/verify', [
        'email' => 'otp@example.com',
        'code' => $code,
    ])->assertUnprocessable();
});

it('ne revele pas si un email existe', function (): void {
    $this->postJson('/api/v1/auth/otp/request', ['email' => 'inconnu@example.com'])
        ->assertOk()
        ->assertJsonMissingPath('data.otp');
});
