<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentaireRequest;
use App\Http\Requests\UpdateCommentaireRequest;
use App\Http\Resources\CommentaireCollection;
use App\Http\Resources\CommentaireResource;
use App\Models\Commentaire;
use App\Models\User;
use Illuminate\Http\Request;

class CommentaireController extends Controller
{
    use ApiResponse;

    private array $relations = ['annonce.conducteur', 'utilisateur'];

    public function index(Request $request)
    {
        $perPage = max(1, min((int) $request->query('per_page', 10), 100));
        $q = trim((string) $request->query('q', ''));
        $sortBy = in_array($request->query('sort_by', 'created_at'), ['id', 'created_at', 'date'], true)
            ? $request->query('sort_by', 'created_at')
            : 'created_at';
        $sortDir = strtolower((string) $request->query('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';

        $query = Commentaire::query()->with($this->relations);

        if ($q !== '') {
            $query->where(function ($subQuery) use ($q) {
                $subQuery
                    ->where('contenu', 'like', "%{$q}%")
                    ->orWhere('id', 'like', "%{$q}%")
                    ->orWhere('annonce_id', 'like', "%{$q}%")
                    ->orWhere('utilisateur_id', 'like', "%{$q}%");
            });
        }

        $user = $request->user();
        if ($user instanceof User && ! $user->isAdmin()) {
            $query->where('utilisateur_id', $user->id);
        }

        $commentaires = $query
            ->orderBy($sortBy, $sortDir)
            ->paginate($perPage)
            ->appends($request->query());

        $resolved = (new CommentaireCollection($commentaires))->resolve();

        return $this->paginatedSuccessResponse($resolved['items'] ?? [], $commentaires, 'Liste des commentaires recuperee.');
    }

    public function store(StoreCommentaireRequest $request)
    {
        $user = $request->user();
        if (! $user instanceof User || ! ($user->isPassager() || $user->isConducteur() || $user->isAdmin())) {
            return $this->errorResponse('Vous n\'etes pas autorise a publier un commentaire.', 403);
        }

        $payload = $request->validated();
        $payload['utilisateur_id'] = $user->id;
        $payload['date'] = $payload['date'] ?? now();
        $commentaire = Commentaire::create($payload);
        $commentaire->load($this->relations);

        return $this->successResponse((new CommentaireResource($commentaire))->resolve(), 'Commentaire cree avec succes.', 201);
    }

    public function show(Commentaire $commentaire)
    {
        $commentaire->load($this->relations);

        return $this->successResponse((new CommentaireResource($commentaire))->resolve(), 'Commentaire recupere avec succes.');
    }

    public function update(UpdateCommentaireRequest $request, Commentaire $commentaire)
    {
        $user = $request->user();
        if ($user instanceof User && ! $user->isAdmin() && $commentaire->utilisateur_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas modifier ce commentaire.', 403);
        }

        $commentaire->update($request->validated());

        return $this->successResponse((new CommentaireResource($commentaire->fresh()->load($this->relations)))->resolve(), 'Commentaire mis a jour avec succes.');
    }

    public function destroy(Commentaire $commentaire)
    {
        $user = request()->user();
        if ($user instanceof User && ! $user->isAdmin() && $commentaire->utilisateur_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas supprimer ce commentaire.', 403);
        }

        $commentaire->delete();

        return $this->successResponse(null, 'Commentaire supprime avec succes.');
    }
}
