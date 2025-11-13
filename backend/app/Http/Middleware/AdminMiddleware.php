<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */

    public function handle(Request $request, Closure $next)
    {
        if (auth('sanctum')->check() && auth('sanctum')->user()->role === 'admin') {
            return $next($request);
        }

        return response()->json([
            'status' => false,
            'message' => 'Unauthorized: Admin access only',
        ], 403);
    }
}
