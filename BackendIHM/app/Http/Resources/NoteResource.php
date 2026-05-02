<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NoteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'evaluateur_id' => $this->evaluateur_id,
            'evalue_id' => $this->evalue_id,
            'valeur' => $this->valeur,
            'commentaire' => $this->commentaire,
            'evaluateur' => new UserResource($this->whenLoaded('evaluateur')),
            'evalue' => new UserResource($this->whenLoaded('evalue')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
