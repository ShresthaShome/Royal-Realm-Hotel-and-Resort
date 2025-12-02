<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:255',
                'username' => 'required|string|min:4|max:25|unique:users,username',
                'phone' => 'required|string|max:20|unique:users,phone',
                'email' => 'required|email|max:255|unique:users,email',
                'password' => 'required|string|min:8|max:100|confirmed',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
            ]);
        }

        $user = User::create($data);

        $token = $user->createToken('auth_token')->plainTextToken;


        return response()->json([
            'status' => true,
            'message' => 'User registered successfully',
            'token' => $token,
        ]);
    }

    public function login(Request $request)
    {
        $request->validate([
            'login' => 'required|string',
            'password' => 'required|string',
        ]);

        $loginInput = $request->login;

        if (filter_var($loginInput, FILTER_VALIDATE_EMAIL)) {
            $loginField = 'email';
        } elseif (preg_match('/^\+?\d+$/', $loginInput)) {
            $loginField = 'phone';
        } else {
            $loginField = 'username';
        }

        $user = User::where($loginField, $request->login)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json([
                'status' => false,
                'message' => 'The provided credentials are incorrect.',
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'User logged in successfully',
            'token' => $token,
            'username' => $user->username,
        ]);
    }

    public function logout()
    {

        $user = auth('sanctum')->user();

        if (method_exists($user->currentAccessToken(), 'delete')) {

            /** @var \Laravel\Sanctum\PersonalAccessToken $token */
            $token = $user->currentAccessToken();
            $token->delete();
        } else {
            auth()->guard('web')->logout();
        }

        return response()->json([
            'status' => true,
            'message' => 'User logged out successfully',
        ]);
    }
}
