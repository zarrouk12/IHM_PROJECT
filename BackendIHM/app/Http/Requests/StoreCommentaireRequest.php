<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentaireRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'annonce_id' => ['required', 'integer', 'exists:annonces,id'],
            'contenu' => ['required', 'string'],
            'date' => ['nullable', 'date'],
        ];
    }
}
