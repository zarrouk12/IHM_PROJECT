<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\AdminResource;
use App\Models\Admin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminAuthController extends Controller
{
    use ApiResponse;

    public function login(LoginRequest $request)
    {
        $admin = Admin::query()->where('email', $request->input('email'))->first();

        if (! $admin || ! Hash::check($request->input('mot_de_passe'), $admin->mot_de_passe)) {
            return $this->errorResponse('Identifiants invalides.', 401);
        }

        $token = $admin->createToken($request->input('device_name', 'admin-api-token'))->plainTextToken;

        return $this->successResponse([
            'user' => (new AdminResource($admin))->resolve(),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Connexion admin reussie.');
    }

    public function token(LoginRequest $request)
    {
        return $this->login($request);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user instanceof Admin) {
            return $this->errorResponse('Utilisateur non autorise.', 403);
        }

        return $this->successResponse((new AdminResource($user))->resolve(), 'Profil admin recupere.');
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if (! $user instanceof Admin) {
            return $this->errorResponse('Utilisateur non autorise.', 403);
        }

        $user->tokens()->delete();

        return $this->successResponse(null, 'Deconnexion admin reussie.');
    }
}
