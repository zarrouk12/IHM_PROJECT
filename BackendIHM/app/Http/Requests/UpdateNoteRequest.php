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
            'valeur' => ['sometimes', 'required', 'integer', 'min:0'],
            'commentaire' => ['sometimes', 'nullable', 'string'],
        ];
    }
}
