<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\ReserveAnnonceRequest;
use App\Http\Requests\StoreAnnonceRequest;
use App\Http\Requests\UpdateAnnonceRequest;
use App\Http\Resources\AnnonceCollection;
use App\Http\Resources\AnnonceResource;
use App\Http\Resources\ReservationResource;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnnonceController extends Controller
{
    use ApiResponse;

    private array $relations = ['admin', 'conducteur', 'validateur', 'reservations.passager', 'commentaires.utilisateur'];

    public function index(Request $request)
    {
        $perPage = max(1, min((int) $request->query('per_page', 10), 100));
        $q = trim((string) $request->query('q', ''));
        $sortBy = in_array($request->query('sort_by', 'created_at'), ['id', 'created_at', 'date_heure', 'prix_par_place', 'nb_places'], true)
            ? $request->query('sort_by', 'created_at')
            : 'created_at';
        $sortDir = strtolower((string) $request->query('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = Annonce::query()->with($this->relations);

        if ($q !== '') {
            $query->where(function ($subQuery) use ($q) {
                $subQuery
                    ->where('ville_depart', 'like', "%{$q}%")
                    ->orWhere('ville_destination', 'like', "%{$q}%")
                    ->orWhere('conditions', 'like', "%{$q}%")
                    ->orWhere('statut', 'like', "%{$q}%");
            });
        }

        if ($request->filled('statut')) {
            $query->where('statut', (string) $request->query('statut'));
        } else {
            $user = $request->user();
            $isOwnerView = $user instanceof User
                && ($user->isAdmin() || $user->isConducteur());
            if (! $isOwnerView) {
                $query->where('statut', 'ouverte');
            }
        }

        if ($request->user() instanceof User
            && $request->user()->isConducteur()
            && ! $request->user()->isAdmin()) {
            $query->where('conducteur_id', $request->user()->id);
        }

        if ($request->filled('ville_depart')) {
            $query->where('ville_depart', 'like', '%' . trim((string) $request->query('ville_depart')) . '%');
        }

        if ($request->filled('ville_destination')) {
            $query->where('ville_destination', 'like', '%' . trim((string) $request->query('ville_destination')) . '%');
        }

        if ($request->filled('date')) {
            $query->whereDate('date_heure', (string) $request->query('date'));
        }

        $annonces = $query
            ->orderBy($sortBy, $sortDir)
            ->paginate($perPage)
            ->appends($request->query());

        $resolved = (new AnnonceCollection($annonces))->resolve();

        return $this->paginatedSuccessResponse($resolved['items'] ?? [], $annonces, 'Liste des annonces recuperee.');
    }

    public function store(StoreAnnonceRequest $request)
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->isConducteur()) {
            return $this->errorResponse('Seul un conducteur peut publier une annonce.', 403);
        }

        $payload = $request->validated();
        $payload['conducteur_id'] = $user->id;
        $payload['admin_id'] = User::query()->where('role', 'admin')->value('id');
        $payload['statut'] = $payload['statut'] ?? 'ouverte';

        $annonce = Annonce::create($payload);
        $annonce->load($this->relations);

        return $this->successResponse((new AnnonceResource($annonce))->resolve(), 'Annonce creee avec succes.', 201);
    }

    public function show(Annonce $annonce)
    {
        $annonce->load($this->relations);

        return $this->successResponse((new AnnonceResource($annonce))->resolve(), 'Annonce recuperee avec succes.');
    }

    public function update(UpdateAnnonceRequest $request, Annonce $annonce)
    {
        $user = $request->user();
        if (! $user instanceof User || (! $user->isAdmin() && $annonce->conducteur_id !== $user->id)) {
            return $this->errorResponse('Vous ne pouvez pas modifier cette annonce.', 403);
        }

        $annonce->update($request->validated());

        return $this->successResponse((new AnnonceResource($annonce->fresh()->load($this->relations)))->resolve(), 'Annonce mise a jour avec succes.');
    }

    public function reserve(ReserveAnnonceRequest $request, Annonce $annonce)
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->isPassager()) {
            return $this->errorResponse('Seul un passager connecte peut reserver une annonce.', 403);
        }

        if ($annonce->statut !== 'ouverte') {
            return $this->errorResponse('Cette annonce n est plus disponible a la reservation.', 422);
        }

        $places = (int) ($request->input('nb_places_reservees') ?? $request->input('nb_places') ?? 0);
        if ($places < 1) {
            return $this->errorResponse('Le nombre de places est obligatoire.', 422);
        }
        $resultat = DB::transaction(function () use ($annonce, $user, $places) {
            // Verrou : deux passagers ne peuvent pas prendre la derniere place en meme temps.
            $motif = Annonce::query()->lockForUpdate()->findOrFail($annonce->id)
                ->motifRefusReservation($places, $user->id);

            return $motif ?? Reservation::create([
                'annonce_id' => $annonce->id,
                'passager_id' => $user->id,
                'date_reservation' => now(),
                'nb_places_reservees' => $places,
                'statut' => 'en_attente',
            ]);
        });

        if (is_string($resultat)) {
            return $this->errorResponse($resultat, 422);
        }

        $reservation = $resultat;
        $reservation->load(['annonce', 'passager']);

        return $this->successResponse((new ReservationResource($reservation))->resolve(), 'Reservation confirmee avec succes.', 201);
    }

    public function destroy(Annonce $annonce)
    {
        $user = request()->user();
        if (! $user instanceof User || (! $user->isAdmin() && $annonce->conducteur_id !== $user->id)) {
            return $this->errorResponse('Vous ne pouvez pas supprimer cette annonce.', 403);
        }

        $annonce->delete();

        return $this->successResponse(null, 'Annonce supprimee avec succes.');
    }
}
