<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class PassagerCollection extends ResourceCollection
{
    public $collects = PassagerResource::class;

    public function toArray(Request $request): array
    {
        return [
            'items' => PassagerResource::collection($this->collection),
        ];
    }
}
