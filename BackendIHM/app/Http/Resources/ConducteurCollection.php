<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ConducteurCollection extends ResourceCollection
{
    public $collects = ConducteurResource::class;

    public function toArray(Request $request): array
    {
        return [
            'items' => ConducteurResource::collection($this->collection),
        ];
    }
}
