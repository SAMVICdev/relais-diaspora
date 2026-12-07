<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProviderController extends Controller
{
    public function apply(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->role->value === 'PROVIDER' || $user->provider_status === 'VALIDATED') {
            abort(409, 'Ce compte est deja un intervenant valide.');
        }
        if ($user->provider_status === 'PENDING') {
            abort(409, 'Une candidature est deja en attente de validation.');
        }

        $data = $request->validate([
            'id_document' => ['required', 'file', 'mimetypes:application/pdf,image/jpeg,image/png,image/webp', 'max:5120'],
        ]);

        $path = $data['id_document']->store('provider-documents', 'private');
        if ($user->id_document_path) {
            Storage::disk('private')->delete($user->id_document_path);
        }

        $user->forceFill([
            'id_document_path' => $path,
            'provider_status' => 'PENDING',
        ])->save();

        return response()->json(['data' => [
            'provider_status' => 'PENDING',
            'message' => 'Candidature envoyee, en attente de validation par un responsable.',
        ]], 201);
    }
}
