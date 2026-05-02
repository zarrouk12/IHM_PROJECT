<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCommentaireRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'annonce_id' => ['sometimes', 'required', 'integer', 'exists:annonces,id'],
            'contenu' => ['sometimes', 'required', 'string'],
            'date' => ['sometimes', 'nullable', 'date'],
        ];
    }
}
