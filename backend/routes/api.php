<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CallController;
use App\Http\Controllers\Api\CommunicationController;
use App\Http\Controllers\Api\DisputeController;
use App\Http\Controllers\Api\HandoverController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProofController;
use App\Http\Controllers\Api\ProviderController;
use App\Http\Controllers\Api\StepController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('/auth/otp/request', [AuthController::class, 'requestOtp'])->middleware('throttle:5,1');
Route::post('/auth/otp/verify', [AuthController::class, 'verifyOtp'])->middleware('throttle:10,1');
Route::post('/webhooks/payment', [PaymentController::class, 'webhook']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/providers/apply', [ProviderController::class, 'apply'])->middleware('throttle:5,1');
    Route::get('/missions', [MissionController::class, 'index']);
    Route::post('/missions', [MissionController::class, 'store']);
    Route::get('/missions/{mission}', [MissionController::class, 'show']);
    Route::post('/missions/{mission}/report', [MissionController::class, 'report']);
    Route::post('/missions/{mission}/offers', [MissionController::class, 'submitOffer']);
    Route::post('/missions/{mission}/offers/{offer}/accept', [MissionController::class, 'acceptOffer']);
    Route::post('/missions/{mission}/steps', [StepController::class, 'store']);
    Route::post('/missions/{mission}/steps/{step}/proofs', [ProofController::class, 'store']);
    Route::post('/missions/{mission}/handover-code', [HandoverController::class, 'generate'])->middleware('throttle:5,1');
    Route::post('/missions/{mission}/handover/validate', [HandoverController::class, 'validate'])->middleware('throttle:5,1');
    Route::post('/missions/{mission}/payments/confirm', [PaymentController::class, 'confirm'])->middleware('throttle:10,1');
    Route::get('/missions/{mission}/messages', [CommunicationController::class, 'index']);
    Route::post('/missions/{mission}/messages', [CommunicationController::class, 'send'])->middleware('throttle:20,1');
    Route::post('/missions/{mission}/calls/token', [CallController::class, 'token']);
    Route::post('/missions/{mission}/disputes', [DisputeController::class, 'open']);
    Route::post('/disputes/{dispute}/resolve', [DisputeController::class, 'resolve']);

    Route::get('/admin/disputes', [AdminController::class, 'disputes']);
    Route::get('/admin/alerts', [AdminController::class, 'alerts']);
    Route::get('/admin/provider-applications', [AdminController::class, 'providerApplications']);
    Route::post('/admin/users/{user}/provider/validate', [AdminController::class, 'validateProvider']);
    Route::post('/admin/users/{user}/provider/reject', [AdminController::class, 'rejectProvider']);
});
