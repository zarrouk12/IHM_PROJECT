<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAnnonceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ville_depart' => ['required', 'string', 'max:255'],
            'ville_destination' => ['required', 'string', 'max:255'],
            'date_heure' => ['required', 'date'],
            'prix_par_place' => ['required', 'numeric', 'min:0'],
            'nb_places' => ['required', 'integer', 'min:1'],
            'conditions' => ['required', 'string', 'max:255'],
            'statut' => ['nullable', 'string', 'max:100'],
        ];
    }
}
