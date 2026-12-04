<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('missions', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->uuid('client_id');
            $table->foreign('client_id')->references('id')->on('users')->cascadeOnDelete();
            $table->uuid('accepted_offer_id')->nullable();
            $table->string('mission_type');
            $table->string('title');
            $table->text('description');
            $table->json('type_payload')->nullable();
            $table->string('status')->default('DRAFT');
            $table->bigInteger('amount_xof');
            $table->string('handover_code_hash')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('missions');
    }
};
