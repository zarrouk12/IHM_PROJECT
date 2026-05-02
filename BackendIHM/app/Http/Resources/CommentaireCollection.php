<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class CommentaireCollection extends ResourceCollection
{
    public $collects = CommentaireResource::class;

    public function toArray(Request $request): array
    {
        return [
            'items' => CommentaireResource::collection($this->collection),
        ];
    }
}
