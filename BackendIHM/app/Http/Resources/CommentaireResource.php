<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommentaireResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'utilisateur_id' => $this->utilisateur_id,
            'annonce_id' => $this->annonce_id,
            'contenu' => $this->contenu,
            'date' => $this->date,
            'annonce' => new AnnonceResource($this->whenLoaded('annonce')),
            'utilisateur' => new UserResource($this->whenLoaded('utilisateur')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
