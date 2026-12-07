<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\ContactAlert;
use App\Models\Dispute;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminController extends Controller
{
    public function disputes(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $query = Dispute::query()->with(['mission.client', 'mission.acceptedOffer.provider', 'resolver']);
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json(['data' => $query->latest()->paginate(50)]);
    }

    public function alerts(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $query = ContactAlert::query()->with(['user', 'mission']);
        if ($reason = $request->query('reason')) {
            $query->where('reason', $reason);
        }

        return response()->json(['data' => $query->latest()->paginate(50)]);
    }

    public function providerApplications(Request $request): JsonResponse
    {
        $this->authorizeAdmin($request);

        $users = User::query()
            ->whereNotNull('id_document_path')
            ->whereIn('provider_status', ['PENDING', 'REJECTED'])
            ->latest()
            ->paginate(50);

        return response()->json(['data' => $users]);
    }

    public function validateProvider(Request $request, User $user): JsonResponse
    {
        $this->authorizeAdmin($request);

        if ($user->provider_status !== 'PENDING') {
            abort(409, 'Aucune candidature en attente pour cet utilisateur.');
        }

        $user->forceFill([
            'role' => UserRole::PROVIDER,
            'provider_status' => 'VALIDATED',
        ])->save();

        return response()->json(['data' => [
            'id' => (string) $user->id,
            'role' => $user->role->value,
            'provider_status' => 'VALIDATED',
        ]]);
    }

    public function rejectProvider(Request $request, User $user): JsonResponse
    {
        $this->authorizeAdmin($request);

        if ($user->provider_status !== 'PENDING') {
            abort(409, 'Aucune candidature en attente pour cet utilisateur.');
        }

        if ($user->id_document_path) {
            Storage::disk('private')->delete($user->id_document_path);
        }
        $user->forceFill([
            'id_document_path' => null,
            'provider_status' => 'REJECTED',
        ])->save();

        return response()->json(['data' => [
            'id' => (string) $user->id,
            'provider_status' => 'REJECTED',
        ]]);
    }

    private function authorizeAdmin(Request $request): void
    {
        if ($request->user()->role->value !== 'ADMIN') {
            abort(403, 'Acces reserve aux administrateurs.');
        }
    }
}
