<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mission_steps', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('mission_id')->constrained('missions')->cascadeOnDelete();
            $table->unsignedInteger('step_order');
            $table->string('label');
            $table->string('status')->default('PENDING');
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mission_steps');
    }
};
