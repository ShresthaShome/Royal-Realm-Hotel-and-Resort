<?php

namespace App\Http\Controllers;

use App\Mail\SendOTP;
use App\Models\Notification;
use App\Models\User;
use App\Models\OTP;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Twilio\Rest\Client;

class OTPController extends Controller
{
  // Send OTP for logged-in users (email/phone verification)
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

    // TODO: send via email or SMS
    return response()->json([
      'status' => true,
      'message' => 'OTP sent successfully',
    ]);
  }

  // Verify OTP for logged-in users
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

  // Send OTP for password reset (unlogged users)
  public function sendReset(Request $request)
  {
    $request->validate([
      'email' => 'required|email|exists:users,email',
    ]);

    $user = User::where('email', $request->email)->first();

    $otp = OTP::create([
      'user_id' => $user->id,
      'code' => rand(100500, 999999),
      'type' => 'email',
      'purpose' => 'reset_password',
      'expires_at' => now()->addMinutes(5),
    ]);

    Mail::to($user->email)->send(new SendOTP($otp->code));

    return response()->json([
      'status' => true,
      'message' => 'OTP sent for password reset',
    ]);
  }

  // Verify OTP and reset password
  public function resetPassword(Request $request)
  {
    $request->validate([
      'phone' => 'required|phone|exists:users,phone',
      'code' => 'required|string',
      'password' => 'required|string|min:8|confirmed',
    ]);

    $user = User::where('phone', $request->phone)->first();

    $otp = OTP::where('user_id', $user->id)
      ->where('purpose', 'reset_password')
      ->where('type', 'phone')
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

    Notification::create([
      'user_id' => $user->id,
      'type' => 'password_reset',
      'message' => 'Password reset successfully',
    ]);

    $user->password = $request->password;
    $user->save();

    return response()->json([
      'status' => true,
      'message' => 'Password reset successfully',
    ]);
  }
}
