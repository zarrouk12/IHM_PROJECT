<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAnnonceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ville_depart' => ['sometimes', 'required', 'string', 'max:255'],
            'ville_destination' => ['sometimes', 'required', 'string', 'max:255'],
            'date_heure' => ['sometimes', 'required', 'date'],
            'prix_par_place' => ['sometimes', 'required', 'numeric', 'min:0'],
            'nb_places' => ['sometimes', 'required', 'integer', 'min:1'],
            'conditions' => ['sometimes', 'required', 'string', 'max:255'],
            'statut' => ['sometimes', 'required', 'string', 'max:100'],
        ];
    }
}
