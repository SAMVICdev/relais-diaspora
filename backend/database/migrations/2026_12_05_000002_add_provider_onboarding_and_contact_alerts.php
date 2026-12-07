<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('id_document_path')->nullable()->after('is_restricted');
            $table->string('provider_status')->nullable()->after('id_document_path');
        });

        Schema::table('missions', function (Blueprint $table): void {
            $table->text('report')->nullable()->after('description');
        });

        Schema::create('contact_alerts', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('mission_id')->nullable()->constrained('missions')->nullOnDelete();
            $table->string('context');
            $table->string('reason');
            $table->text('excerpt')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_alerts');

        Schema::table('missions', function (Blueprint $table): void {
            $table->dropColumn('report');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['id_document_path', 'provider_status']);
        });
    }
};
