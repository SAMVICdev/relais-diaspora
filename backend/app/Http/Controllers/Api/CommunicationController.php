<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Mission;
use App\Services\ContactFilterService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CommunicationController extends Controller
{
    public function send(Request $request, Mission $mission): JsonResponse
    {
        $data = $request->validate(['body' => ['required', 'string', 'max:5000']]);
        $user = $request->user();
        $isParticipant = $mission->client_id === $user->id
            || $mission->offers()->where('provider_id', $user->id)->exists();
        if (! $isParticipant) {
            abort(403, 'Acces interdit.');
        }
        if ($user->is_restricted) {
            abort(422, 'Compte restreint.');
        }

        $reason = app(ContactFilterService::class)->detectBlockReason($data['body']);
        if ($reason !== null) {
            throw ValidationException::withMessages([
                'body' => ['Message bloque : tentative d\'echange de contact detectee.'],
            ]);
        }

        $message = Message::query()->create([
            'mission_id' => $mission->id,
            'sender_id' => $user->id,
            'body' => $data['body'],
        ]);

        return response()->json(['data' => $message->load('sender')], 201);
    }
}
