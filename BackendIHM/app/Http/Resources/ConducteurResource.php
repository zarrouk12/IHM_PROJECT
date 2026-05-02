<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConducteurResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return array_merge((new UserResource($this))->toArray($request), [
            'annonces' => AnnonceResource::collection($this->whenLoaded('annoncesPubliees')),
            'notes_recues' => NoteResource::collection($this->whenLoaded('notesRecues')),
        ]);
    }
}
