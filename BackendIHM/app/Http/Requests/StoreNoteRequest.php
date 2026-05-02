<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'evalue_id' => ['required', 'integer', 'exists:users,id'],
            'valeur' => ['required', 'integer', 'min:0'],
            'commentaire' => ['nullable', 'string'],
        ];
    }
}
