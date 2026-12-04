<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Services\EscrowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function confirm(Request $request, Mission $mission): JsonResponse
    {
        $escrow = $mission->escrowPayment;
        if (! $escrow) {
            abort(409, 'Aucun paiement en sequestre pour cette mission.');
        }

        $key = $request->header('Idempotency-Key');
        if (! $key) {
            abort(422, 'Le header Idempotency-Key est requis.');
        }

        $user = $request->user();
        $party = $mission->client_id === $user->id
            ? 'client'
            : (($mission->offers()->where('provider_id', $user->id)->exists()) ? 'provider' : null);

        if (! $party) {
            abort(403, 'Utilisateur non autorise a confirmer ce paiement.');
        }

        $confirmed = app(EscrowService::class)->confirmRelease($escrow, $party, $key);

        return response()->json([
            'data' => $confirmed->load('transactions'),
        ]);
    }
}
