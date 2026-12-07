<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin Demo',
            'email' => 'admin@relais-diaspora.local',
            'password' => Hash::make('demo-admin'),
            'display_name' => 'Responsable',
            'role' => UserRole::ADMIN,
        ]);

        User::factory()->create([
            'name' => 'Client Demo',
            'email' => 'client@relais-diaspora.local',
            'password' => Hash::make('demo-client'),
            'display_name' => 'Client Demo',
            'role' => UserRole::CLIENT,
        ]);

        User::factory()->create([
            'name' => 'Prestataire Demo',
            'email' => 'prestataire@relais-diaspora.local',
            'password' => Hash::make('demo-provider'),
            'display_name' => 'Prestataire Demo',
            'role' => UserRole::PROVIDER,
            'provider_status' => 'VALIDATED',
        ]);
    }
}
