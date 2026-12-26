<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReservationRequest;
use App\Http\Requests\UpdateReservationRequest;
use App\Http\Resources\ReservationCollection;
use App\Http\Resources\ReservationResource;
use App\Models\Annonce;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReservationController extends Controller
{
    use ApiResponse;

    private array $relations = ['annonce.conducteur', 'passager'];

    public function index(Request $request)
    {
        $perPage = max(1, min((int) $request->query('per_page', 10), 100));
        $q = trim((string) $request->query('q', ''));
        $sortBy = in_array($request->query('sort_by', 'created_at'), ['id', 'created_at', 'date_reservation', 'nb_places_reservees', 'statut'], true)
            ? $request->query('sort_by', 'created_at')
            : 'created_at';
        $sortDir = strtolower((string) $request->query('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = Reservation::query()->with($this->relations);
        $user = $request->user();

        if ($user instanceof User) {
            if ($user->isPassager() && ! $user->isAdmin() && ! $user->isConducteur()) {
                $query->where('passager_id', $user->id);
            } elseif ($user->isConducteur() && ! $user->isAdmin()) {
                $query->whereHas('annonce', fn ($annonceQuery) => $annonceQuery->where('conducteur_id', $user->id));
            }
        }

        if ($q !== '') {
            $query->where(function ($subQuery) use ($q) {
                $subQuery
                    ->where('statut', 'like', "%{$q}%")
                    ->orWhere('id', 'like', "%{$q}%")
                    ->orWhere('annonce_id', 'like', "%{$q}%")
                    ->orWhere('passager_id', 'like', "%{$q}%");
            });
        }

        if ($request->filled('statut')) {
            $query->where('statut', (string) $request->query('statut'));
        }

        $reservations = $query
            ->orderBy($sortBy, $sortDir)
            ->paginate($perPage)
            ->appends($request->query());

        $resolved = (new ReservationCollection($reservations))->resolve();

        return $this->paginatedSuccessResponse($resolved['items'] ?? [], $reservations, 'Liste des reservations recuperee.');
    }

    public function store(StoreReservationRequest $request)
    {
        $user = $request->user();
        $payload = $request->validated();

        if ($user instanceof User && ! $user->isAdmin()) {
            $payload['passager_id'] = $user->id;
        }

        $payload['statut'] = $payload['statut'] ?? 'en_attente';
        $payload['date_reservation'] = $payload['date_reservation'] ?? now();

        $resultat = DB::transaction(function () use ($payload) {
            $annonce = Annonce::query()->lockForUpdate()->findOrFail($payload['annonce_id']);
            $motif = $annonce->statut !== 'ouverte'
                ? 'Cette annonce n est plus disponible a la reservation.'
                : $annonce->motifRefusReservation((int) $payload['nb_places_reservees'], (int) ($payload['passager_id'] ?? 0));

            return $motif ?? Reservation::create($payload);
        });

        if (is_string($resultat)) {
            return $this->errorResponse($resultat, 422);
        }

        $reservation = $resultat;
        $reservation->load($this->relations);

        return $this->successResponse((new ReservationResource($reservation))->resolve(), 'Reservation creee avec succes.', 201);
    }

    public function show(Reservation $reservation)
    {
        $reservation->load($this->relations);

        return $this->successResponse((new ReservationResource($reservation))->resolve(), 'Reservation recuperee avec succes.');
    }

    public function update(UpdateReservationRequest $request, Reservation $reservation)
    {
        $user = $request->user();
        if ($user instanceof User && ! $user->isAdmin()) {
            $ownsReservation = $reservation->passager_id === $user->id;
            $ownsAnnonce = optional($reservation->annonce)->conducteur_id === $user->id;

            if (! $ownsReservation && ! $ownsAnnonce) {
                return $this->errorResponse('Vous ne pouvez pas modifier cette reservation.', 403);
            }
        }

        $payload = $request->validated();
        $motif = DB::transaction(function () use ($reservation, $payload) {
            $statut = $payload['statut'] ?? $reservation->statut;

            if (! in_array($statut, ['annulee', 'refusee'], true)) {
                $motif = Annonce::query()->lockForUpdate()
                    ->findOrFail($payload['annonce_id'] ?? $reservation->annonce_id)
                    ->motifRefusReservation(
                        (int) ($payload['nb_places_reservees'] ?? $reservation->nb_places_reservees),
                        (int) ($payload['passager_id'] ?? $reservation->passager_id),
                        $reservation->id
                    );

                if ($motif !== null) {
                    return $motif;
                }
            }

            $reservation->update($payload);

            return null;
        });

        if ($motif !== null) {
            return $this->errorResponse($motif, 422);
        }

        return $this->successResponse((new ReservationResource($reservation->fresh()->load($this->relations)))->resolve(), 'Reservation mise a jour avec succes.');
    }

    public function destroy(Reservation $reservation)
    {
        $user = request()->user();
        if ($user instanceof User && ! $user->isAdmin()) {
            if ($user->isConducteur() && ! $user->isPassager()) {
                return $this->errorResponse('Un conducteur ne peut pas supprimer une reservation. Utilisez Refuser.', 403);
            }
            if ($reservation->passager_id !== $user->id) {
                return $this->errorResponse('Vous ne pouvez pas supprimer cette reservation.', 403);
            }
        }

        $reservation->delete();

        return $this->successResponse(null, 'Reservation supprimee avec succes.');
    }

    public function reservationsPassager(Request $request)
    {
        $user = $request->user();

        $reservations = Reservation::query()
            ->with($this->relations)
            ->where('passager_id', $user->id)
            ->latest()
            ->get();

        return $this->successResponse(
            ReservationResource::collection($reservations)->resolve(),
            'Liste de vos reservations recuperee.'
        );
    }

    public function reservationsConducteur(Request $request)
    {
        $user = $request->user();

        $reservations = Reservation::query()
            ->with($this->relations)
            ->whereHas('annonce', fn ($q) => $q->where('conducteur_id', $user->id))
            ->latest()
            ->get();

        return $this->successResponse(
            ReservationResource::collection($reservations)->resolve(),
            'Liste des reservations sur vos annonces recuperee.'
        );
    }

    public function accepter(Request $request, Reservation $reservation)
    {
        $user = $request->user();
        $reservation->load($this->relations);

        if (! $user->isAdmin() && optional($reservation->annonce)->conducteur_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas accepter cette reservation.', 403);
        }

        if ($reservation->statut !== 'en_attente') {
            return $this->errorResponse('Cette reservation a deja ete traitee.', 422);
        }

        $reservation->update(['statut' => 'confirmee']);

        return $this->successResponse(
            (new ReservationResource($reservation->fresh()->load($this->relations)))->resolve(),
            'Reservation acceptee avec succes.'
        );
    }

    public function refuser(Request $request, Reservation $reservation)
    {
        $user = $request->user();
        $reservation->load($this->relations);

        if (! $user->isAdmin() && optional($reservation->annonce)->conducteur_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas refuser cette reservation.', 403);
        }

        if ($reservation->statut !== 'en_attente') {
            return $this->errorResponse('Cette reservation a deja ete traitee.', 422);
        }

        $reservation->update(['statut' => 'refusee']);

        return $this->successResponse(
            (new ReservationResource($reservation->fresh()->load($this->relations)))->resolve(),
            'Reservation refusee.'
        );
    }

    public function annuler(Request $request, Reservation $reservation)
    {
        $user = $request->user();

        if (! $user->isAdmin() && $reservation->passager_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas annuler cette reservation.', 403);
        }

        if (in_array($reservation->statut, ['annulee', 'refusee'], true)) {
            return $this->errorResponse('Cette reservation est deja annulee ou refusee.', 422);
        }

        $reservation->update(['statut' => 'annulee']);

        return $this->successResponse(
            (new ReservationResource($reservation->fresh()->load($this->relations)))->resolve(),
            'Reservation annulee avec succes.'
        );
    }
}
