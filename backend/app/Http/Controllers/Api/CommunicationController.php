<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Mission;
use App\Services\ContactModerationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CommunicationController extends Controller
{
    public function index(Request $request, Mission $mission): JsonResponse
    {
        $this->authorizeParticipant($request, $mission);

        return response()->json([
            'data' => $mission->messages()
                ->where('is_blocked', false)
                ->with('sender')
                ->latest()
                ->limit(100)
                ->get()
                ->reverse()
                ->values(),
        ]);
    }

    public function send(Request $request, Mission $mission): JsonResponse
    {
        $data = $request->validate(['body' => ['required', 'string', 'max:5000']]);
        $user = $request->user();
        $this->authorizeParticipant($request, $mission);
        if ($user->is_restricted) {
            abort(422, 'Compte restreint.');
        }

        $moderation = app(ContactModerationService::class);
        $reason = $moderation->check($user, $data['body'], 'message', $mission);
        if ($reason !== null) {
            Message::query()->create([
                'mission_id' => $mission->id,
                'sender_id' => $user->id,
                'body' => $data['body'],
                'is_blocked' => true,
                'block_reason' => $reason,
            ]);

            throw ValidationException::withMessages([
                'body' => ['Message bloque : tentative d\'echange de contact detectee. Le responsable a ete alerte.'],
            ]);
        }

        $splitReason = $moderation->checkSplit($user, $mission, $data['body']);
        if ($splitReason !== null) {
            Message::query()->create([
                'mission_id' => $mission->id,
                'sender_id' => $user->id,
                'body' => $data['body'],
                'is_blocked' => true,
                'block_reason' => $splitReason,
            ]);

            throw ValidationException::withMessages([
                'body' => ['Message bloque : contact reconstitue a partir de plusieurs messages.'],
            ]);
        }

        $message = Message::query()->create([
            'mission_id' => $mission->id,
            'sender_id' => $user->id,
            'body' => $data['body'],
        ]);

        return response()->json(['data' => $message->load('sender')], 201);
    }

    private function authorizeParticipant(Request $request, Mission $mission): void
    {
        $user = $request->user();
        $isParticipant = $mission->client_id === $user->id
            || $mission->acceptedOffer?->provider_id === $user->id;

        if (! $isParticipant) {
            abort(403, 'Acces interdit.');
        }
    }
}
