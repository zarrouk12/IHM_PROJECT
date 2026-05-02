<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class AdminCollection extends ResourceCollection
{
    public $collects = AdminResource::class;

    public function toArray(Request $request): array
    {
        return [
            'items' => AdminResource::collection($this->collection),
        ];
    }
}
