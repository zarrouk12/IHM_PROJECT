<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\AdminCollection;
use App\Http\Resources\AdminResource;
use App\Http\Resources\UserResource;
use App\Models\Annonce;
use App\Models\Commentaire;
use App\Models\Note;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    use ApiResponse;

    private array $relations = ['annoncesPubliees'];

    public function index()
    {
        $admins = User::query()->where('role', 'admin')->with($this->relations)->latest()->get();

        return $this->successResponse((new AdminCollection($admins))->resolve(), 'Liste des admins recuperee.');
    }

    public function store(Request $request)
    {
        $payload = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['nullable', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'telephone' => ['nullable', 'string', 'max:50'],
            'mot_de_passe' => ['required', 'string', 'min:8'],
            'statut' => ['nullable', 'string', 'max:100'],
        ]);
        $payload['role'] = 'admin';

        $admin = User::create($payload);
        $admin->load($this->relations);

        return $this->successResponse((new AdminResource($admin))->resolve(), 'Admin cree avec succes.', 201);
    }

    public function show(int $admin)
    {
        $admin = User::query()->where('role', 'admin')->with($this->relations)->findOrFail($admin);
        $admin->load($this->relations);

        return $this->successResponse((new AdminResource($admin))->resolve(), 'Admin recupere avec succes.');
    }

    public function update(Request $request, int $admin)
    {
        $admin = User::query()->where('role', 'admin')->findOrFail($admin);
        $payload = $request->validate([
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'prenom' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', 'unique:users,email,' . $admin->id],
            'telephone' => ['sometimes', 'nullable', 'string', 'max:50'],
            'mot_de_passe' => ['sometimes', 'required', 'string', 'min:8'],
            'statut' => ['sometimes', 'required', 'string', 'max:100'],
        ]);
        $admin->update($payload);

        return $this->successResponse((new AdminResource($admin->fresh()->load($this->relations)))->resolve(), 'Admin mis a jour avec succes.');
    }

    public function destroy(int $admin)
    {
        $admin = User::query()->where('role', 'admin')->findOrFail($admin);
        $admin->delete();

        return $this->successResponse(null, 'Admin supprime avec succes.');
    }

    public function stats()
    {
        return $this->successResponse([
            'users' => User::query()->count(),
            'passagers' => User::query()->where('role', 'passager')->count(),
            'conducteurs' => User::query()->where('role', 'conducteur')->count(),
            'annonces' => Annonce::query()->count(),
            'reservations' => Reservation::query()->count(),
        ], 'Statistiques globales recuperees.');
    }

    public function utilisateurs(Request $request)
    {
        $query = User::query();

        if ($request->filled('role')) {
            $query->where('role', (string) $request->query('role'));
        }

        if ($request->filled('statut')) {
            $query->where('statut', (string) $request->query('statut'));
        }

        if ($request->filled('q')) {
            $q = (string) $request->query('q');
            $query->where(function ($sub) use ($q) {
                $sub->where('nom', 'like', "%{$q}%")
                    ->orWhere('prenom', 'like', "%{$q}%")
                    ->orWhere('email', 'like', "%{$q}%");
            });
        }

        $users = $query->latest()->get();

        return $this->successResponse(
            UserResource::collection($users)->resolve(),
            'Liste des utilisateurs recuperee.'
        );
    }

    public function activer(int $user)
    {
        $target = User::query()->findOrFail($user);
        $target->update(['statut' => 'actif']);

        return $this->successResponse(
            (new UserResource($target->fresh()))->resolve(),
            'Compte active avec succes.'
        );
    }

    public function bannir(int $user)
    {
        $target = User::query()->findOrFail($user);

        if ($target->role === 'admin') {
            return $this->errorResponse('Impossible de bannir un administrateur.', 403);
        }

        $target->update(['statut' => 'banni']);
        $target->tokens()->delete();

        return $this->successResponse(
            (new UserResource($target->fresh()))->resolve(),
            'Compte banni avec succes.'
        );
    }

    public function statistiques()
    {
        $reservationsParStatut = Reservation::query()
            ->selectRaw('statut, COUNT(*) as total')
            ->groupBy('statut')
            ->pluck('total', 'statut');

        $annoncesParStatut = Annonce::query()
            ->selectRaw('statut, COUNT(*) as total')
            ->groupBy('statut')
            ->pluck('total', 'statut');

        return $this->successResponse([
            'utilisateurs' => [
                'total' => User::query()->count(),
                'actifs' => User::query()->where('statut', 'actif')->count(),
                'en_attente' => User::query()->where('statut', 'en_attente_validation')->count(),
                'bannis' => User::query()->where('statut', 'banni')->count(),
                'admins' => User::query()->where('role', 'admin')->count(),
                'conducteurs' => User::query()->where('role', 'conducteur')->count(),
                'passagers' => User::query()->where('role', 'passager')->count(),
            ],
            'annonces' => [
                'total' => Annonce::query()->count(),
                'par_statut' => $annoncesParStatut,
            ],
            'reservations' => [
                'total' => Reservation::query()->count(),
                'par_statut' => $reservationsParStatut,
            ],
            'commentaires' => Commentaire::query()->count(),
            'notes' => Note::query()->count(),
        ], 'Statistiques detaillees recuperees.');
    }
}
