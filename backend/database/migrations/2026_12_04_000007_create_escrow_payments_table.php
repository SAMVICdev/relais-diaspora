<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('escrow_payments', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('mission_id')->unique()->constrained('missions')->cascadeOnDelete();
            $table->string('status');
            $table->bigInteger('amount_xof');
            $table->boolean('client_confirmed')->default(false);
            $table->boolean('provider_confirmed')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('escrow_payments');
    }
};
