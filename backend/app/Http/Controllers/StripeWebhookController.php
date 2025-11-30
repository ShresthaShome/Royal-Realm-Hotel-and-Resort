<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Webhook;
use Stripe\Exception\SignatureVerificationException;

class StripeWebhookController extends Controller
{
    public function handleWebhook(Request $request)
    {
        // 1. Get the Stripe Secret
        $stripeSecret = config('services.stripe.webhook_secret');
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        try {
            // 2. Verify the webhook signature for security
            $event = Webhook::constructEvent($payload, $sigHeader, $stripeSecret);
        } catch (SignatureVerificationException $e) {
            Log::error('Stripe Webhook Signature Verification Failed: ' . $e->getMessage());
            return response('Signature Verification Failed', 400);
        } catch (\UnexpectedValueException $e) {
            return response('Invalid Payload', 400);
        }

        // Handle the event
        switch ($event->type) {
            case 'checkout.session.completed':
                $session = $event->data->object;

                // 3. Process a successful payment
                if ($session->payment_status === 'paid') {
                    $this->handleSuccessfulPayment($session);
                }
                break;

            // Add other events (e.g., payment_intent.succeeded) if needed
            default:
                // Log and ignore other event types
                Log::info('Received Stripe event type: ' . $event->type);
        }

        return response('Webhook Handled', 200);
    }

    protected function handleSuccessfulPayment($session)
    {
        $bookingId = $session->metadata->booking_id ?? null;
        $stripePaymentIntentId = $session->payment_intent; // The actual payment ID

        if (!$bookingId) {
            Log::error('Stripe Webhook Error: Missing booking_id in metadata for session ' . $session->id);
            return;
        }

        // 4. Find the initial PENDING payment record using the session ID
        $payment = Payment::where('transaction_id', $session->id)->first();
        $booking = Booking::find($bookingId);

        if ($payment && $booking) {
            // 5. Update payment status to completed
            $payment->update([
                'status' => 'completed',
                'transaction_id' => $stripePaymentIntentId, // Store the final Payment Intent ID
                'details' => json_encode(['customer_email' => $session->customer_details->email]),
            ]);

            // 6. Update booking status (e.g., from 'pending' to 'confirmed')
            $booking->update(['status' => 'confirmed']);

            // 7. Send notification to the user
            Notification::create([
                'user_id' => $booking->user_id,
                'title' => 'Booking Confirmed',
                'message' => "Payment of {$payment->amount} for booking #{$booking->id} is confirmed. Booking is now confirmed.",
            ]);
        } else {
            Log::error('Stripe Webhook Error: Could not find pending payment or booking ID ' . $bookingId);
        }
    }
}
