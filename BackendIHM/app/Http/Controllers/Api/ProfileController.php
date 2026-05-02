<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    use ApiResponse;

    public function show(Request $request)
    {
        $user = $request->user();

        return $this->successResponse([
            'user' => (new UserResource($user))->resolve(),
            'role' => $user->role,
        ], 'Profil recupere avec succes.');
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $payload = $request->validate([
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'prenom' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'telephone' => ['sometimes', 'required', 'string', 'max:50'],
            'permis_conduire' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $user->update($payload);

        return $this->successResponse([
            'user' => (new UserResource($user->fresh()))->resolve(),
            'role' => $user->role,
        ], 'Profil mis a jour avec succes.');
    }

    public function changerMotDePasse(Request $request)
    {
        $user = $request->user();

        $payload = $request->validate([
            'ancien_mot_de_passe' => ['required', 'string'],
            'nouveau_mot_de_passe' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'nouveau_mot_de_passe.confirmed' => 'La confirmation du nouveau mot de passe ne correspond pas.',
        ]);

        if (! Hash::check($payload['ancien_mot_de_passe'], $user->mot_de_passe)) {
            return $this->errorResponse('L ancien mot de passe est incorrect.', 422);
        }

        $user->update(['mot_de_passe' => $payload['nouveau_mot_de_passe']]);

        return $this->successResponse(null, 'Mot de passe modifie avec succes.');
    }

    public function destroy(Request $request)
    {
        $user = $request->user();

        $user->tokens()->delete();
        $user->delete();

        return $this->successResponse(null, 'Compte supprime avec succes.');
    }
}
