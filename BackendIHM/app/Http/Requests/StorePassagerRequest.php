<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePassagerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'prenom' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'telephone' => ['required', 'string', 'max:50'],
            'mot_de_passe' => ['required', 'string', 'min:8', 'confirmed'],
            'statut' => ['nullable', 'string', 'max:100'],
            'permis_conduire' => ['nullable', 'string', 'max:255'],
            'role' => ['nullable', Rule::in(['passager'])],
        ];
    }

    public function messages(): array
    {
        return [
            'mot_de_passe.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
        ];
    }
}
