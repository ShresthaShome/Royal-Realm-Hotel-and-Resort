<?php

namespace App\Http\Controllers;

use App\Mail\SendOTP;
use App\Models\Notification;
use App\Models\User;
use App\Models\OTP;
use FFI\Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Twilio\Rest\Client;

class OTPController extends Controller
{
  public function send(Request $request)
  {
    $request->validate([
      'type' => 'required|in:email,phone',
    ]);

    $user = auth('sanctum')->user();

    $otp = OTP::create([
      'user_id' => $user->id,
      'code' => rand(100000, 999999),
      'type' => $request->type,
      'purpose' => 'verify',
      'expires_at' => now()->addMinutes(5),
    ]);

    if ($request->type === 'email') {
      Mail::to($user->email)->send(new SendOTP($otp->code));
    } else {
      $twilio = new Client(env('TWILIO_SID'), env('TWILIO_TOKEN'));

      $twilio->messages->create(
        $user->phone,
        [
          'from' => env('TWILIO_FROM'),
          'body' => "Your OTP is: {$otp->code}. It expires in 5 minutes."
        ]
      );
    }

    return response()->json([
      'status' => true,
      'message' => 'OTP sent successfully',
    ]);
  }

  public function verify(Request $request)
  {
    $request->validate([
      'code' => 'required|string',
      'type' => 'required|in:email,phone',
    ]);

    $user = auth('sanctum')->user();
    /** @var \App\Models\User $user */

    $otp = OTP::where('user_id', $user->id)
      ->where('type', $request->type)
      ->where('purpose', 'verify')
      ->where('used', false)
      ->where('expires_at', '>', now())
      ->first();

    if (!$otp || $otp->code != $request->code) {
      return response()->json([
        'status' => false,
        'message' => 'Invalid or expired OTP',
      ], 422);
    }

    $otp->used = true;
    $otp->save();

    if ($request->type === 'email') {
      $user->email_verified_at = now();
    } else {
      $user->phone_verified_at = now();
    }

    $user->save();

    Notification::create([
      'user_id' => $user->id,
      'type' => 'verification',
      'message' => ucfirst($request->type) . ' verified successfully',
    ]);

    return response()->json([
      'status' => true,
      'message' => ucfirst($request->type) . ' verified successfully',
    ]);
  }

  public function sendReset(Request $request)
  {
    try {
      $request->validate([
        'email' => ['required', 'email', 'exists:users,email'],
      ]);
    } catch (ValidationException $e) {
      return response()->json([
        'status' => false,
        'message' => 'The provided email is not registered.',
      ]);
    }

    try {
      $email = $request->email;
      $user = User::where('email', $email)->first();

      $key = 'otp-reset-' . $email;

      if (RateLimiter::tooManyAttempts($key, 3)) {
        $seconds = RateLimiter::availableIn($key);
        return response()->json([
          'status' => false,
          'message' => "Too many OTP requests. Please try again in {$seconds} seconds.",
        ]);
      }
      RateLimiter::hit($key, 300);

      DB::transaction(function () use ($user) {
        OTP::where('user_id', $user->id)
          ->where('purpose', 'reset_password')
          ->where('expires_at', '>', now())
          ->update(['used' => true]);

        $newCode = random_int(100000, 999999);
        $expiresAt = now()->addMinutes(5);

        $otp = OTP::create([
          'user_id' => $user->id,
          'code' => $newCode,
          'type' => 'email',
          'purpose' => 'reset_password',
          'expires_at' => $expiresAt,
        ]);

        Mail::to($user->email)->send(new SendOTP($otp->code));
      });

      return response()->json([
        'status' => true,
        'message' => 'OTP sent successfully. Check your inbox.',
      ]);
    } catch (Exception $e) {
      Log::error("Failed to send password reset OTP for user ID {$user->id}: " . $e->getMessage());

      return response()->json([
        'status' => false,
        'message' => 'An error occurred while processing your request. Please try again.',
      ]);
    }
  }

  public function resetPassword(Request $request)
  {
    try {
      $request->validate([
        'email' => 'required|email|exists:users,email',
        'code' => 'required|string',
        'password' => 'required|string|min:8|confirmed',
      ]);
    } catch (ValidationException $e) {
      return response()->json([
        'status' => false,
        'message' => 'Validation failed: ' . $e->getMessage(),
      ]);
    }

    $user = User::where('email', $request->email)->first();

    if (!$user) {
      return response()->json([
        'status' => false,
        'message' => 'User not found',
      ]);
    }
    try {
      $otp = OTP::where('user_id', $user->id)
        ->where('purpose', 'reset_password')
        ->where('type', 'email')
        ->where('used', false)
        ->where('expires_at', '>', now())
        ->first();

      if (!$otp || $otp->code != $request->code) {
        return response()->json([
          'status' => false,
          'message' => 'Invalid or expired OTP',
        ]);
      }

      $otp->used = true;
      $otp->save();

      Notification::create([
        'user_id' => $user->id,
        'title' => 'Password Reset',
        'message' => 'Password reset successfully',
      ]);

      $user->password = $request->password;
      $user->save();
    } catch (Exception $e) {
      return response()->json([
        'status' => false,
        'message' => 'An error occurred while processing your request. Please try again.',
      ]);
    }

    return response()->json([
      'status' => true,
      'message' => 'Password reset successfully',
    ]);
  }
}
