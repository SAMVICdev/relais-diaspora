<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'display_name' => ['sometimes', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'display_name' => $data['display_name'] ?? 'Membre',
            'role' => UserRole::CLIENT,
        ]);

        $token = $user->createToken('api')->plainTextToken;

        return response()->json(['data' => [
            'user' => $this->publicUser($user),
            'token' => $token,
        ]], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', $credentials['email'])->first();
        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => ['Identifiants invalides.']]);
        }

        return response()->json([
            'data' => [
                'user' => $this->publicUser($user),
                'token' => $user->createToken('api')->plainTextToken,
            ],
        ]);
    }

    public function requestOtp(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);

        $user = User::query()->where('email', $data['email'])->first();
        if (! $user) {
            return response()->json(['data' => [
                'message' => 'Si le compte existe, un code a ete envoye.',
            ]]);
        }

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        Cache::put('otp:'.$user->email, Hash::make($code), now()->addMinutes(5));

        return response()->json(['data' => [
            'otp' => $code,
            'expires_in' => 300,
            'message' => 'OTP simule : aucun SMS reel n est envoye, le code est retourne pour la demonstration.',
        ]]);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'code' => ['required', 'string', 'size:6'],
        ]);

        $user = User::query()->where('email', $data['email'])->first();
        $hashed = $user ? Cache::get('otp:'.$user->email) : null;

        if (! $user || ! is_string($hashed) || ! Hash::check($data['code'], $hashed)) {
            throw ValidationException::withMessages(['code' => ['Code OTP invalide ou expire.']]);
        }

        Cache::forget('otp:'.$user->email);

        return response()->json(['data' => [
            'user' => $this->publicUser($user),
            'token' => $user->createToken('api')->plainTextToken,
        ]]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['data' => ['message' => 'Deconnexion reussie.']]);
    }

    /**
     * @return array{id: string, display_name: string, role: string, is_restricted: bool, provider_status: string|null}
     */
    private function publicUser(User $user): array
    {
        return [
            'id' => (string) $user->id,
            'display_name' => (string) ($user->display_name ?: 'Membre'),
            'role' => $user->role->value,
            'is_restricted' => (bool) $user->is_restricted,
            'provider_status' => $user->provider_status,
        ];
    }
}
