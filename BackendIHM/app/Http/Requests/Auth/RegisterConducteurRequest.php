<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterConducteurRequest extends FormRequest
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
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom est obligatoire.',
            'prenom.required' => 'Le prenom est obligatoire.',
            'email.required' => 'L adresse e-mail est obligatoire.',
            'email.email' => 'L adresse e-mail saisie n est pas valide.',
            'email.unique' => 'Cette adresse e-mail est deja utilisee.',
            'telephone.required' => 'Le numero de telephone est obligatoire.',
            'mot_de_passe.required' => 'Le mot de passe est obligatoire.',
            'mot_de_passe.min' => 'Le mot de passe doit contenir au moins 8 caracteres.',
            'mot_de_passe.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
            'permis_conduire.required' => 'Le numero de permis de conduire est obligatoire.',
        ];
    }
}