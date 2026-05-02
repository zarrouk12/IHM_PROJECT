<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'annonce_id' => $this->annonce_id,
            'passager_id' => $this->passager_id,
            'date_reservation' => $this->date_reservation,
            'nb_places_reservees' => $this->nb_places_reservees,
            'statut' => $this->statut,
            'annonce' => new AnnonceResource($this->whenLoaded('annonce')),
            'passager' => new PassagerResource($this->whenLoaded('passager')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
