<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\PassagerResource;
use App\Models\Passager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class PassagerAuthController extends Controller
{
    use ApiResponse;

    public function login(LoginRequest $request)
    {
        $passager = Passager::query()->where('email', $request->input('email'))->first();

        if (! $passager || ! Hash::check($request->input('mot_de_passe'), $passager->mot_de_passe)) {
            return $this->errorResponse('Identifiants invalides.', 401);
        }

        $token = $passager->createToken($request->input('device_name', 'passager-api-token'))->plainTextToken;

        return $this->successResponse([
            'user' => (new PassagerResource($passager))->resolve(),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Connexion passager reussie.');
    }

    public function token(LoginRequest $request)
    {
        return $this->login($request);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user instanceof Passager) {
            return $this->errorResponse('Utilisateur non autorise.', 403);
        }

        return $this->successResponse((new PassagerResource($user))->resolve(), 'Profil passager recupere.');
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if (! $user instanceof Passager) {
            return $this->errorResponse('Utilisateur non autorise.', 403);
        }

        $user->tokens()->delete();

        return $this->successResponse(null, 'Deconnexion passager reussie.');
    }
}
