<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterConducteurRequest;
use App\Http\Requests\Auth\RegisterPassagerRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use ApiResponse;

    public function registerPassager(RegisterPassagerRequest $request)
    {
        $user = User::create([
            'nom' => $request->input('nom'),
            'prenom' => $request->input('prenom'),
            'email' => $request->input('email'),
            'telephone' => $request->input('telephone'),
            'statut' => 'actif',
            'role' => 'passager',
            'mot_de_passe' => $request->input('mot_de_passe'),
        ]);

        return $this->successResponse([
            'user' => (new UserResource($user))->resolve(),
            'role' => 'passager',
        ], 'Inscription passager reussie. Connectez-vous pour reserver.', 201);
    }

    public function registerConducteur(RegisterConducteurRequest $request)
    {
        $user = User::create([
            'nom' => $request->input('nom'),
            'prenom' => $request->input('prenom'),
            'email' => $request->input('email'),
            'telephone' => $request->input('telephone'),
            'statut' => 'en_attente_validation',
            'role' => 'conducteur',
            'mot_de_passe' => $request->input('mot_de_passe'),
            'permis_conduire' => $request->input('permis_conduire'),
        ]);

        return $this->successResponse([
            'user' => (new UserResource($user))->resolve(),
            'role' => 'conducteur',
        ], 'Inscription conducteur reussie. Votre compte est en attente de validation par un administrateur.', 201);
    }

    public function login(LoginRequest $request)
    {
        $user = User::query()->where('email', (string) $request->input('email'))->first();
        $role = $user?->role;

        if (! $user || ! $role || ! Hash::check((string) $request->input('mot_de_passe'), $user->mot_de_passe)) {
            return $this->errorResponse('Identifiants invalides.', 401);
        }

        if ($user->statut === 'banni') {
            return $this->errorResponse('Votre compte a ete suspendu. Contactez l administrateur.', 403);
        }

        if ($user->statut !== 'actif') {
            return $this->errorResponse('Votre compte est en attente de validation par un administrateur.', 403);
        }

        $token = $user->createToken($request->input('device_name', $role . '-api-token'))->plainTextToken;

        return $this->successResponse([
            'user' => (new UserResource($user))->resolve(),
            'role' => $role,
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Connexion reussie.');
    }

    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user) {
            return $this->errorResponse('Utilisateur non authentifie.', 401);
        }

        return $this->successResponse([
            'user' => (new UserResource($user))->resolve(),
            'role' => $user->role,
        ], 'Profil utilisateur recupere.');
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if (! $user) {
            return $this->errorResponse('Utilisateur non authentifie.', 401);
        }

        $currentToken = $user->currentAccessToken();

        if ($currentToken) {
            $user->tokens()->whereKey($currentToken->id)->delete();
        } else {
            $user->tokens()->delete();
        }

        return $this->successResponse(null, 'Deconnexion reussie.');
    }
}