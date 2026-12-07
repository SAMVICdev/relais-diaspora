<?php

declare(strict_types=1);

it('allows the configured frontend origin to call the versioned api', function (): void {
    config()->set('cors.allowed_origins', ['http://localhost:5173']);

    $this->withHeaders([
        'Origin' => 'http://localhost:5173',
        'Access-Control-Request-Method' => 'POST',
        'Access-Control-Request-Headers' => 'authorization,content-type',
    ])->options('/api/v1/auth/login')
        ->assertNoContent()
        ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
});

it('does not allow arbitrary origins', function (): void {
    config()->set('cors.allowed_origins', ['http://localhost:5173']);

    $this->withHeaders([
        'Origin' => 'https://untrusted.example',
        'Access-Control-Request-Method' => 'GET',
    ])->options('/api/v1/missions')
        ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
});
