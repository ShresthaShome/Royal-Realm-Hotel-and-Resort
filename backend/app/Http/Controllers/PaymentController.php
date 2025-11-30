<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Stripe\Checkout\Session;
use Stripe\Stripe;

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
    public function createStripeSession(Request $request, Booking $booking)
    {
        $user = auth('sanctum')->user();

        // 1. Authorization check
        if ($booking->user_id !== $user->id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized or invalid booking.'], 403);
        }

        // 2. Initial validation: The booking must have a calculated total amount
        if ($booking->total_price <= 0) {
            return response()->json(['status' => false, 'message' => 'Booking amount is invalid.'], 400);
        }

        // 3. Initialize Stripe
        Stripe::setApiKey(config('services.stripe.secret'));

        // Convert to cents (Stripe uses the smallest currency unit)
        $amountInCents = round($booking->total_amount * 100);

        try {
            // 4. Create the Stripe Checkout Session
            $session = Session::create([
                'payment_method_types' => ['card'],
                'line_items' => [
                    [
                        'price_data' => [
                            'currency' => 'bdt',
                            'unit_amount' => $amountInCents,
                            'product_data' => [
                                'name' => 'Booking for ' . $booking->room->name,
                                'description' => 'Dates: ' . $booking->check_in . ' to ' . $booking->check_out,
                                'images' => [config('app.url') . '/storage/' . $booking->room->image],
                            ],
                        ],
                        'quantity' => 1,
                    ],
                ],
                'mode' => 'payment',
                // 5. Success and Cancel URLs should redirect back to your Next.js app
                'success_url' => config('app.url') . "/payment/success?session_id={CHECKOUT_SESSION_ID}",
                'cancel_url' => config('app.url') . "/booking/{$booking->id}?status=cancelled",

                // 6. Pass booking ID as metadata for later lookup in the webhook
                'metadata' => [
                    'booking_id' => $booking->id,
                    'user_id' => $user->id,
                ],
            ]);

            // 7. Store a PENDING payment record *before* redirection
            // This links the Stripe Session ID to your booking record.
            Payment::create([
                'booking_id' => $booking->id,
                'amount' => $booking->total_amount,
                'status' => 'pending',
                'payment_method' => 'stripe',
                'transaction_id' => $session->id, // Use Session ID as transaction ID initially
            ]);


            return response()->json([
                'status' => true,
                'message' => 'Stripe session created',
                'session_id' => $session->id,
                'checkout_url' => $session->url,
            ]);
        } catch (\Exception $e) {
            Log::error("Stripe Session Creation Failed: " . $e->getMessage());
            return response()->json(['status' => false, 'message' => 'Payment initiation failed.'], 500);
        }
    }

        // Notification::create([
        //     'user_id' => $booking->user_id,
        //     'title' => 'Booking Created',
        //     'message' => "Payment of {$payment->amount} for booking #{$booking->id} has been completed successfully.",
        // ]);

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
