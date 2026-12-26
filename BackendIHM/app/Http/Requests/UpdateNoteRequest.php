<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'evalue_id' => ['sometimes', 'required', 'integer', 'exists:users,id'],
            'valeur' => ['sometimes', 'required', 'integer', 'min:1', 'max:5'],
            'commentaire' => ['sometimes', 'nullable', 'string'],
        ];
    }
}
