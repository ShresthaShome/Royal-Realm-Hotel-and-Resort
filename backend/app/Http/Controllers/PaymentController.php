<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Notification;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user = auth('sanctum')->user();

        if ($user->role === 'admin') {
            $payments = Payment::with('booking.user', 'booking.room')->get();
        } else {
            $payments = Payment::whereHas('booking', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            })->with('booking.room')->get();
        }

        return response()->json([
            'status' => true,
            'payments' => $payments,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Booking $booking)
    {
        $user = auth('sanctum')->user();

        if ($booking->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        try {
            $data = $request->validate([
                'amount' => 'required|numeric|min:0.01',
                'payment_method' => 'required|string|max:50',
                'transaction_id' => 'nullable|string|max:100',
                'details' => 'nullable|string',
                'status' => 'nullable|string|in:pending,completed,failed',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
            ]);
        }

        $payment = Payment::create(array_merge($data, [
            'booking_id' => $booking->id,
            'status' => $data['status'] ?? 'pending',
        ]));

        Notification::create([
            'user_id' => $booking->user_id,
            'title' => 'Booking Created',
            'message' => "Payment of {$payment->amount} for booking #{$booking->id} has been completed successfully.",
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Payment created successfully',
            'payment' => $payment,
        ]);
    }

    /**
     * Display the specified resource.
     */

    public function show(Payment $payment)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin' && $payment->booking->user_id !== $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        return response()->json([
            'status' => true,
            'payment' => $payment->load('booking.room'),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Payment $payment)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin' && $payment->booking->user_id !== $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        try {
            $data = $request->validate([
                'status' => 'in:pending,completed,failed',
                'payment_method' => 'nullable|string|max:50',
                'transaction_id' => 'nullable|string|max:100',
                'details' => 'nullable|string',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
            ]);
        }

        $payment->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Payment updated successfully',
            'payment' => $payment,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Payment $payment)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $payment->delete();

        return response()->json([
            'status' => true,
            'message' => 'Payment deleted successfully',
        ]);
    }
}
