<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommunicationController;
use App\Http\Controllers\Api\DisputeController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProofController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/missions', [MissionController::class, 'index']);
    Route::post('/missions', [MissionController::class, 'store']);
    Route::get('/missions/{mission}', [MissionController::class, 'show']);
    Route::post('/missions/{mission}/offers', [MissionController::class, 'submitOffer']);
    Route::post('/missions/{mission}/offers/{offer}/accept', [MissionController::class, 'acceptOffer']);
    Route::post('/missions/{mission}/payments/confirm', [PaymentController::class, 'confirm']);
    Route::post('/missions/{mission}/messages', [CommunicationController::class, 'send']);
    Route::post('/missions/{mission}/steps/{step}/proofs', [ProofController::class, 'store']);
    Route::post('/missions/{mission}/disputes', [DisputeController::class, 'open']);
    Route::post('/disputes/{dispute}/resolve', [DisputeController::class, 'resolve']);
});
