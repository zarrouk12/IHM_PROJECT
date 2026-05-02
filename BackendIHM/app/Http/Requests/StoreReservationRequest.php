<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'annonce_id' => ['required', 'integer', 'exists:annonces,id'],
            'passager_id' => ['nullable', 'integer', 'exists:users,id'],
            'date_reservation' => ['nullable', 'date'],
            'nb_places_reservees' => ['required', 'integer', 'min:1'],
            'statut' => ['nullable', 'string', 'max:100'],
        ];
    }
}
