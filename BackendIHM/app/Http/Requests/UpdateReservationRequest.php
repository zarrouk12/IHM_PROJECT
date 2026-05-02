<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'annonce_id' => ['sometimes', 'required', 'integer', 'exists:annonces,id'],
            'passager_id' => ['sometimes', 'nullable', 'integer', 'exists:users,id'],
            'date_reservation' => ['sometimes', 'required', 'date'],
            'nb_places_reservees' => ['sometimes', 'required', 'integer', 'min:1'],
            'statut' => ['sometimes', 'required', 'string', 'max:100'],
        ];
    }
}
