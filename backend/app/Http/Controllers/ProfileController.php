<?php

namespace App\Http\Controllers;

use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{

    // Profile API
    public function show(User $user)
    {
        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'User not found',
            ], 404);
        }

        return response()->json([
            'status' => true,
            'message' => 'User profile data',
            'user' => $user,
        ]);
    }


    /**
     * Update the specified resource in storage.
     */

    public function update(Request $request, User $user)
    {
        $requestUser = $request->user();

        if ($requestUser->id !== $user->id && $requestUser->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        try {
            $data = $request->validate([
                'name' => 'string|max:255',
                'username' => 'string|min:4|max:25|unique:users,username,' . $user->id,
                'phone' => 'string|max:20|unique:users,phone,' . $user->id,
                'email' => 'email|max:255|unique:users,email,' . $user->id,
                'password' => 'string|min:8|max:100|confirmed',
                'profile_picture' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg,webp|max:4096',
                'email_verified_at' => 'sometimes|nullable|date',
                'phone_verified_at' => 'sometimes|nullable|date',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error: ' . $e->getMessage(),
            ]);
        }


        if (isset($data['profile_picture'])) {

            try {
                if ($user->profile_picture && Storage::disk('public')->exists($user->profile_picture)) {
                    Storage::disk('public')->delete($user->profile_picture);
                }

                $data['profile_picture'] = $data['profile_picture']->store('profiles', 'public');
            } catch (Exception $e) {
                return response()->json([
                    'status' => false,
                    'message' => 'Failed to upload profile picture' . $e->getMessage(),
                ], 500);
            }
        }

        if (isset($data['password'])) {
            $user->password = $data['password'];
        }


        if (isset($data['email']) && $data['email'] !== $user->email) {
            $user->email = $data['email'];

            if (!isset($data['email_verified_at'])) {
                $user->email_verified_at = null;
            } else {
                $user->email_verified_at = $data['email_verified_at'];
            }
        }


        if (isset($data['phone']) && $data['phone'] !== $user->phone) {
            $user->phone = $data['phone'];

            if (!isset($data['phone_verified_at'])) {
                $user->phone_verified_at = null;
            } else {
                $user->phone_verified_at = $data['phone_verified_at'];
            }
        }

        $user->fill(
            array_diff_key($data, array_flip(['password', 'email', 'phone', 'email_verified_at', 'phone_verified_at']))
        );


        $user->save();

        return response()->json([
            'status' => true,
            'message' => 'User profile updated successfully',
            'user' => $user,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $userToDelete)
    {
        $user = auth('sanctum')->user();

        if ($user->id !== $userToDelete->id && $user->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        if ($userToDelete->profile_picture && Storage::disk('public')->exists($userToDelete->profile_picture)) {
            Storage::disk('public')->delete($userToDelete->profile_picture);
        }

        $userToDelete->tokens()->delete();

        $userToDelete->delete();

        return response()->json([
            'status' => true,
            'message' => 'User account deleted successfully.',
        ]);
    }
}
