<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $adminId = $this->route('admin')?->id;

        return [
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'prenom' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($adminId)],
            'telephone' => ['sometimes', 'nullable', 'string', 'max:50'],
            'mot_de_passe' => ['sometimes', 'required', 'string', 'min:8'],
            'statut' => ['sometimes', 'required', 'string', 'max:100'],
        ];
    }
}
