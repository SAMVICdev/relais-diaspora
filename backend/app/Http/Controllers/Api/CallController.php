<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\MissionStatus;
use App\Http\Controllers\Controller;
use App\Models\Mission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CallController extends Controller
{
    public function token(Request $request, Mission $mission): JsonResponse
    {
        $user = $request->user();
        $isClient = $mission->client_id === $user->id;
        $isProvider = $mission->acceptedOffer()
            ->where('provider_id', $user->id)
            ->exists();

        if ((! $isClient && ! $isProvider) || $mission->status !== MissionStatus::IN_PROGRESS) {
            abort(403, 'Utilisateur non autorise pour cet appel.');
        }

        $apiKey = (string) config('services.livekit.api_key');
        $apiSecret = (string) config('services.livekit.api_secret');
        if ($apiKey === '' || $apiSecret === '') {
            abort(503, 'LiveKit n\'est pas configure.');
        }

        $expiresAt = now()->addMinutes(15);
        $identity = 'participant_'.substr(str_replace('-', '', (string) $user->id), 0, 12);
        $payload = [
            'iss' => $apiKey,
            'sub' => $identity,
            'name' => $identity,
            'iat' => now()->getTimestamp(),
            'nbf' => now()->getTimestamp(),
            'exp' => $expiresAt->getTimestamp(),
            'video' => [
                'room' => 'mission_'.$mission->id,
                'roomJoin' => true,
                'canPublish' => true,
                'canSubscribe' => true,
                'canPublishSources' => ['microphone'],
            ],
        ];

        $header = $this->base64UrlEncode(json_encode([
            'alg' => 'HS256',
            'typ' => 'JWT',
        ], JSON_UNESCAPED_SLASHES));
        $body = $this->base64UrlEncode(json_encode($payload, JSON_UNESCAPED_SLASHES));
        $signature = $this->base64UrlEncode(
            hash_hmac('sha256', $header.'.'.$body, $apiSecret, true),
        );

        return response()->json([
            'room_name' => 'mission_'.$mission->id,
            'livekit_token' => $header.'.'.$body.'.'.$signature,
            'livekit_url' => (string) config('services.livekit.url'),
            'expires_at' => $expiresAt->toIso8601String(),
        ]);
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
