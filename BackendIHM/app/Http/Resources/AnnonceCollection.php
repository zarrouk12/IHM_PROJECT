<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class AnnonceCollection extends ResourceCollection
{
    public $collects = AnnonceResource::class;

    public function toArray(Request $request): array
    {
        return [
            'items' => AnnonceResource::collection($this->collection),
        ];
    }
}
