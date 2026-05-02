<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class ReservationCollection extends ResourceCollection
{
    public $collects = ReservationResource::class;

    public function toArray(Request $request): array
    {
        return [
            'items' => ReservationResource::collection($this->collection),
        ];
    }
}
