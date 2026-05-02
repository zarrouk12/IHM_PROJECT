<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * Usage in routes: ->middleware('role:admin') or ->middleware('role:passager,conducteur')
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'data' => null,
                'message' => 'Non authentifie.',
                'status' => 'error',
            ], 401);
        }

        if ($user->statut !== 'actif') {
            $message = $user->statut === 'banni'
                ? 'Votre compte a ete suspendu. Contactez l administrateur.'
                : 'Votre compte est en attente de validation par un administrateur.';

            return response()->json([
                'data' => null,
                'message' => $message,
                'status' => 'error',
            ], 403);
        }

        if (! empty($roles) && ! in_array($user->role, $roles, true)) {
            return response()->json([
                'data' => null,
                'message' => 'Acces interdit pour ce role.',
                'status' => 'error',
            ], 403);
        }

        return $next($request);
    }
}
