<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'nom_complet' => $this->full_name,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'statut' => $this->statut,
            'role' => $this->role,
            'permis_conduire' => $this->permis_conduire,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}