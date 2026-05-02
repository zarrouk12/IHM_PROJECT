<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReserveAnnonceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nb_places' => ['nullable', 'integer', 'min:1'],
            'nb_places_reservees' => ['nullable', 'integer', 'min:1'],
        ];
    }
}