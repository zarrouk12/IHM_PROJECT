<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreConducteurRequest extends FormRequest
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
            'permis_conduire' => ['required', 'string', 'max:255'],
            'statut' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', Rule::in(['conducteur'])],
        ];
    }

    public function messages(): array
    {
        return [
            'mot_de_passe.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
        ];
    }
}
