<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PassagerResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return array_merge((new UserResource($this))->toArray($request), [
            'reservations' => ReservationResource::collection($this->whenLoaded('reservations')),
            'commentaires' => CommentaireResource::collection($this->whenLoaded('commentaires')),
            'notes_donnees' => NoteResource::collection($this->whenLoaded('notesDonnees')),
        ]);
    }
}
