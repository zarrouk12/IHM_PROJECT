<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\ConducteurResource;
use App\Models\Conducteur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ConducteurAuthController extends Controller
{
    use ApiResponse;

    public function login(LoginRequest $request)
    {
        $conducteur = Conducteur::query()->where('email', $request->input('email'))->first();

        if (! $conducteur || ! Hash::check($request->input('mot_de_passe'), $conducteur->mot_de_passe)) {
            return $this->errorResponse('Identifiants invalides.', 401);
        }

        $token = $conducteur->createToken($request->input('device_name', 'conducteur-api-token'))->plainTextToken;

        return $this->successResponse([
            'user' => (new ConducteurResource($conducteur))->resolve(),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Connexion conducteur reussie.');
    }

    public function token(LoginRequest $request)
    {
        return $this->login($request);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user instanceof Conducteur) {
            return $this->errorResponse('Utilisateur non autorise.', 403);
        }

        return $this->successResponse((new ConducteurResource($user))->resolve(), 'Profil conducteur recupere.');
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if (! $user instanceof Conducteur) {
            return $this->errorResponse('Utilisateur non autorise.', 403);
        }

        $user->tokens()->delete();

        return $this->successResponse(null, 'Deconnexion conducteur reussie.');
    }
}
