<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use App\Http\Controllers\Controller;
use App\Models\Mission;
use App\Models\Offer;
use App\Services\ContactModerationService;
use App\Services\EscrowService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class MissionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Mission::query()->with(['client', 'offers', 'escrowPayment']);

        $user = $request->user();
        if ($user->role->value === 'CLIENT') {
            $query->where('client_id', $user->id);
        } elseif ($user->role->value === 'PROVIDER') {
            $query->where(function ($missions) use ($user): void {
                $missions->where('status', MissionStatus::PUBLISHED->value)
                    ->orWhereHas('acceptedOffer', fn ($offer) => $offer->where('provider_id', $user->id));
            });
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
        $user = $request->user();
        if ($user->role->value !== 'CLIENT') {
            abort(403, 'Seul un client peut creer une demande.');
        }
        if ($user->is_restricted) {
            abort(422, 'Compte restreint.');
        }

        $data = $request->validate([
            'mission_type' => ['required', Rule::enum(MissionType::class)],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'amount_xof' => ['required', 'integer', 'min:1'],
            'type_payload' => ['sometimes', 'array'],
        ]);

        $moderation = app(ContactModerationService::class);
        foreach (['title' => $data['title'], 'description' => $data['description']] as $field => $text) {
            if ($moderation->check($user, $text, 'mission_'.$field) !== null) {
                throw ValidationException::withMessages([
                    $field => ['Contenu bloque : tentative d\'echange de contact detectee.'],
                ]);
            }
        }

        $mission = Mission::query()->create([
            ...$data,
            'client_id' => $user->id,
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
        if ($request->user()->role->value !== 'PROVIDER') {
            abort(403, 'Seul un prestataire peut soumettre une offre.');
        }
        if ($request->user()->is_restricted) {
            abort(422, 'Compte restreint.');
        }
        if ($mission->client_id === $request->user()->id) {
            abort(403, 'Un client ne peut pas proposer une offre sur sa mission.');
        }

        $data = $request->validate([
            'proposed_amount_xof' => ['required', 'integer', 'min:1'],
            'estimated_days' => ['required', 'integer', 'min:1'],
        ]);

        if ($mission->status !== MissionStatus::PUBLISHED) {
            abort(422, 'La mission n\'est pas ouverte aux offres.');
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
        $key = $request->header('Idempotency-Key');
        if (! $key || strlen($key) < 8 || strlen($key) > 128) {
            abort(422, 'Un header Idempotency-Key de 8 a 128 caracteres est requis.');
        }

        $escrow = DB::transaction(function () use ($key, $mission, $offer, $request) {
            $lockedMission = Mission::query()->lockForUpdate()->findOrFail($mission->id);
            if ($lockedMission->client_id !== $request->user()->id) {
                abort(403, 'Seul le client de la mission peut accepter une offre.');
            }
            if ($offer->mission_id !== $lockedMission->id) {
                abort(404, 'Offre introuvable pour cette mission.');
            }

            if ($lockedMission->accepted_offer_id === $offer->id) {
                $transaction = app(EscrowService::class)->holdFunds(
                    $lockedMission,
                    $offer->proposed_amount_xof,
                    $key,
                );

                return $transaction->escrowPayment;
            }

            if ($lockedMission->status !== MissionStatus::PUBLISHED || $lockedMission->accepted_offer_id !== null) {
                abort(409, 'L offre ne peut pas etre acceptee dans cet etat.');
            }

            $lockedOffer = Offer::query()
                ->where('mission_id', $lockedMission->id)
                ->lockForUpdate()
                ->findOrFail($offer->id);
            if ($lockedOffer->status !== 'PENDING') {
                abort(409, 'Cette offre n est plus disponible.');
            }

            $transaction = app(EscrowService::class)->holdFunds(
                $lockedMission,
                $lockedOffer->proposed_amount_xof,
                $key,
            );
            $lockedMission->update([
                'accepted_offer_id' => $lockedOffer->id,
                'status' => MissionStatus::IN_PROGRESS,
            ]);
            $lockedOffer->update(['status' => 'ACCEPTED']);
            $lockedMission->offers()
                ->whereKeyNot($lockedOffer->id)
                ->where('status', 'PENDING')
                ->update(['status' => 'REJECTED']);

            return $transaction->escrowPayment;
        });

        return response()->json([
            'data' => $escrow?->load('transactions'),
        ]);
    }

    public function report(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $isProvider = $mission->accepted_offer_id !== null
            && $mission->acceptedOffer?->provider_id === $user->id;
        if (! $isProvider) {
            abort(403, 'Seul le prestataire affecte peut deposer un compte rendu.');
        }
        if (! in_array($mission->status, [MissionStatus::IN_PROGRESS, MissionStatus::PROOF_SUBMITTED], true)) {
            abort(409, 'Le compte rendu ne peut etre depose que sur une mission en cours.');
        }

        $data = $request->validate(['report' => ['required', 'string', 'max:5000']]);

        $mission->forceFill(['report' => $data['report']])->save();

        return response()->json(['data' => $mission->fresh()]);
    }

    private function authorizeMission(Request $request, Mission $mission): void
    {
        $user = $request->user();
        $isClient = $mission->client_id === $user->id;
        $isProvider = $mission->acceptedOffer?->provider_id === $user->id;

        if (! $isClient && ! $isProvider && $user->role->value !== 'ADMIN') {
            abort(403, 'Acces interdit a cette mission.');
        }
    }
}
