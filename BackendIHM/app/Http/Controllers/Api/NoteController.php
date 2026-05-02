<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreNoteRequest;
use App\Http\Requests\UpdateNoteRequest;
use App\Http\Resources\NoteCollection;
use App\Http\Resources\NoteResource;
use App\Models\Note;
use App\Models\User;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    use ApiResponse;

    private array $relations = ['evaluateur', 'evalue'];

    public function index(Request $request)
    {
        $query = Note::query()->with($this->relations)->latest();
        $user = $request->user();

        if ($user instanceof User && ! $user->isAdmin()) {
            // Un utilisateur non-admin (passager / conducteur) ne voit et ne gere que ses propres notes.
            $query->where('evaluateur_id', $user->id);
        }

        $notes = $query->get();

        return $this->successResponse((new NoteCollection($notes))->resolve(), 'Liste des notes recuperee.');
    }

    public function store(StoreNoteRequest $request)
    {
        $user = $request->user();
        if (! $user instanceof User || ! ($user->isPassager() || $user->isConducteur() || $user->isAdmin())) {
            return $this->errorResponse('Vous n\'etes pas autorise a attribuer une note.', 403);
        }

        $payload = $request->validated();
        $payload['evaluateur_id'] = $user->id;
        $note = Note::create($payload);
        $note->load($this->relations);

        return $this->successResponse((new NoteResource($note))->resolve(), 'Note creee avec succes.', 201);
    }

    public function show(Note $note)
    {
        $note->load($this->relations);

        return $this->successResponse((new NoteResource($note))->resolve(), 'Note recuperee avec succes.');
    }

    public function update(UpdateNoteRequest $request, Note $note)
    {
        $user = $request->user();
        if ($user instanceof User && ! $user->isAdmin() && $note->evaluateur_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas modifier cette note.', 403);
        }

        $note->update($request->validated());

        return $this->successResponse((new NoteResource($note->fresh()->load($this->relations)))->resolve(), 'Note mise a jour avec succes.');
    }

    public function destroy(Note $note)
    {
        $user = request()->user();
        if ($user instanceof User && ! $user->isAdmin() && $note->evaluateur_id !== $user->id) {
            return $this->errorResponse('Vous ne pouvez pas supprimer cette note.', 403);
        }

        $note->delete();

        return $this->successResponse(null, 'Note supprimee avec succes.');
    }
}
