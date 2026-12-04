<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\Offer;
use App\Services\EscrowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MissionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Mission::query()->with(['client', 'offers', 'escrowPayment']);

        $user = $request->user();
        if ($user->role->value === 'CLIENT') {
            $query->where('client_id', $user->id);
        } elseif ($user->role->value === 'PROVIDER') {
            $query->whereHas('offers', fn ($offers) => $offers->where('provider_id', $user->id));
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($missionType = $request->query('mission_type')) {
            $query->where('mission_type', $missionType);
        }

        return response()->json(['data' => $query->latest()->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'mission_type' => ['required', Rule::enum(MissionType::class)],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'amount_xof' => ['required', 'integer', 'min:1'],
            'type_payload' => ['sometimes', 'array'],
        ]);

        $mission = Mission::query()->create([
            ...$data,
            'client_id' => $request->user()->id,
            'status' => MissionStatus::PUBLISHED,
        ]);

        return response()->json(['data' => $mission->load(['client', 'offers'])], 201);
    }

    public function show(Request $request, Mission $mission): JsonResponse
    {
        $this->authorizeMission($request, $mission);

        return response()->json([
            'data' => $mission->load(['client', 'offers.provider', 'steps.proofs', 'escrowPayment.transactions']),
        ]);
    }

    public function submitOffer(Request $request, Mission $mission): JsonResponse
    {
        $data = $request->validate([
            'proposed_amount_xof' => ['required', 'integer', 'min:1'],
            'estimated_days' => ['required', 'integer', 'min:1'],
        ]);

        if ($mission->status !== MissionStatus::PUBLISHED) {
            abort(422, 'La mission n\'est pas ouverte aux offres.');
        }
        if ($request->user()->role->value !== 'PROVIDER') {
            abort(403, 'Seul un prestataire peut soumettre une offre.');
        }

        $offer = Offer::query()->create([
            'mission_id' => $mission->id,
            'provider_id' => $request->user()->id,
            ...$data,
        ]);

        return response()->json(['data' => $offer->load('provider')], 201);
    }

    public function acceptOffer(Request $request, Mission $mission, Offer $offer): JsonResponse
    {
        if ($mission->client_id !== $request->user()->id) {
            abort(403, 'Seul le client de la mission peut accepter une offre.');
        }
        if ($offer->mission_id !== $mission->id || $mission->accepted_offer_id !== null) {
            abort(409, 'L\'offre ne peut pas etre acceptee dans cet etat.');
        }

        $key = $request->header('Idempotency-Key');
        if (! $key) {
            abort(422, 'Le header Idempotency-Key est requis.');
        }

        app(EscrowService::class)->holdFunds(
            $mission,
            $offer->proposed_amount_xof,
            $key,
        );

        $mission->update([
            'accepted_offer_id' => $offer->id,
            'status' => MissionStatus::IN_PROGRESS,
        ]);
        $offer->update(['status' => 'ACCEPTED']);

        return response()->json([
            'data' => $mission->escrowPayment()->with('transactions')->firstOrFail(),
        ]);
    }

    private function authorizeMission(Request $request, Mission $mission): void
    {
        $user = $request->user();
        $isClient = $mission->client_id === $user->id;
        $isProvider = $mission->offers()->where('provider_id', $user->id)->exists();

        if (! $isClient && ! $isProvider && $user->role->value !== 'ADMIN') {
            abort(403, 'Acces interdit a cette mission.');
        }
    }
}
