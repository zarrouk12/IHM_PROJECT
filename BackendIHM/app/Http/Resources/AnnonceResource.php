<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AnnonceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'conducteur_id' => $this->conducteur_id,
            'admin_id' => $this->admin_id,
            'validated_by' => $this->validated_by,
            'ville_depart' => $this->ville_depart,
            'ville_destination' => $this->ville_destination,
            'date_heure' => $this->date_heure,
            'prix_par_place' => $this->prix_par_place,
            'nb_places' => $this->nb_places,
            'conditions' => $this->conditions,
            'statut' => $this->statut,
            'admin' => new AdminResource($this->whenLoaded('admin')),
            'conducteur' => new ConducteurResource($this->whenLoaded('conducteur')),
            'validateur' => new AdminResource($this->whenLoaded('validateur')),
            'reservations' => ReservationResource::collection($this->whenLoaded('reservations')),
            'commentaires' => CommentaireResource::collection($this->whenLoaded('commentaires')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
