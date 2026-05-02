<?php

namespace App\Http\Controllers\Api\Concerns;

use Illuminate\Http\JsonResponse;
use Illuminate\Pagination\LengthAwarePaginator;

trait ApiResponse
{
    protected function successResponse(mixed $data, string $message, int $httpCode = 200): JsonResponse
    {
        return response()->json([
            'data' => $data,
            'message' => $message,
            'status' => 'success',
        ], $httpCode);
    }

    protected function errorResponse(string $message, int $httpCode = 422, mixed $data = null): JsonResponse
    {
        return response()->json([
            'data' => $data,
            'message' => $message,
            'status' => 'error',
        ], $httpCode);
    }

    protected function paginatedSuccessResponse(
        mixed $items,
        LengthAwarePaginator $paginator,
        string $message,
        int $httpCode = 200
    ): JsonResponse {
        if (is_object($items) && method_exists($items, 'toArray')) {
            $items = $items->toArray(request());
        }

        return $this->successResponse([
            'items' => $items,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
        ], $message, $httpCode);
    }
}
