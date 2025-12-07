<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Notification;
use App\Models\Room;
use DateTime;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user = auth('sanctum')->user();
        /** @var \App\Models\User $user */

        if ($user->isAdmin()) {
            $bookings = Booking::with('room', 'user')->latest()->take(50)->get();
        } else {
            $bookings = $user->bookings()->with('room')->latest()->get();
        }

        return response()->json([
            'status' => true,
            'bookings' => $bookings,
        ]);
    }


    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        try {
            $data = $request->validate([
                'room_id' => 'required|integer|exists:rooms,id',
                'check_in' => 'required|date|after_or_equal:today',
                'check_out' => 'required|date|after:check_in',
                'guest_count' => 'required|integer|min:1',
                'total_price' => 'nullable|numeric|min:1',
                'payment_status' => 'in:pending,paid,failed',
                'payment_id' => 'nullable|string|max:255',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error' . $e->getMessage(),
            ], 422);
        }

        $room = Room::find($data['room_id']);

        $overlapping = Booking::where('room_id', $room->id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->where(function ($query) use ($data) {
                $query->whereBetween('check_in', [$data['check_in'], $data['check_out']])
                    ->orWhereBetween('check_out', [$data['check_in'], $data['check_out']])
                    ->orWhere(function ($q) use ($data) {
                        $q->where('check_in', '<=', $data['check_in'])
                            ->where('check_out', '>=', $data['check_out']);
                    });
            })->exists();

        if ($overlapping) {
            return response()->json([
                'status' => false,
                'message' => 'Room is not available for selected dates',
            ], 400);
        }

        if ($data['guest_count'] > $room->capacity) {
            return response()->json([
                'status' => false,
                'message' => 'Guest count exceeds room capacity',
            ], 400);
        }

        if (!isset($data['total_price']) || $data['total_price'] < 1) {
            $nights = (new DateTime($data['check_in']))->diff(new DateTime($data['check_out']))->days;
            $totalPrice = $nights * $room->price_per_night;

            $data['total_price'] = $totalPrice;
        }

        $booking = Booking::create([
            'user_id' => $user->id,
            'room_id' => $room->id,
            'check_in' => $data['check_in'],
            'check_out' => $data['check_out'],
            'total_price' => $totalPrice,
            'guest_count' =>  $data['guest_count'],
            'status' => 'pending',
            'payment_status' => $data['payment_status'] ?? 'pending',
            'payment_id' => $data['payment_id'] ?? null,
        ]);

        Notification::create([
            'user_id' => $user->id,
            'title' => 'Booking Created',
            'message' => "Your booking (#{$booking->id}) for room {$booking->room->name} from {$booking->check_in} to {$booking->check_out} has been created.",
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Booking created successfully',
            'booking' => $booking->load('room'),
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Booking $booking)
    {
        $authUser = auth('sanctum')->user();

        if ($authUser->role !== 'admin' && $authUser->id !== $booking->user_id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $booking->load('user', 'room');

        return response()->json([
            'status' => true,
            'booking' => $booking,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Booking $booking)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin' && $booking->user_id !== $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        try {
            $data = $request->validate([
                'check_in' => 'date|after_or_equal:today',
                'check_out' => 'date|after:check_in',
                'guest_count' => 'integer|min:1',
                'total_price' => 'nullable|numeric|min:1',
                'status' => 'in:pending,cancelled',
                'payment_status' => 'in:pending,paid,failed',
                'payment_id' => 'nullable|string|max:255',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error: ' . $e->getMessage(),
            ], 422);
        }

        $room = $booking->room;

        if (isset($data['check_in']) && isset($data['check_out'])) {

            $overlapping = Booking::where('room_id', $room->id)
                ->where('id', '!=', $booking->id)
                ->whereIn('status', ['pending', 'confirmed'])
                ->where(function ($query) use ($data) {
                    $query->whereBetween('check_in', [$data['check_in'], $data['check_out']])
                        ->orWhereBetween('check_out', [$data['check_in'], $data['check_out']])
                        ->orWhere(function ($q) use ($data) {
                            $q->where('check_in', '<=', $data['check_in'])
                                ->where('check_out', '>=', $data['check_out']);
                        });
                })->exists();

            if ($overlapping) {
                return response()->json([
                    'status' => false,
                    'message' => 'Room is not available for selected dates',
                ], 400);
            }

            $nights = (new DateTime($data['check_in']))->diff(new DateTime($data['check_out']))->days;
            $totalPrice = $nights * $room->price_per_night;
            $data['total_price'] = $totalPrice;
        }

        if (isset($data['check_in']) xor isset($data['check_out'])) {
            return response()->json([
                'status' => false,
                'message' => 'Both check-in and check-out are required when updating booking dates.'
            ], 422);
        }


        if (isset($data['guest_count']) && $data['guest_count'] > $room->capacity) {
            return response()->json([
                'status' => false,
                'message' => 'Guest count exceeds room capacity',
            ], 400);
        }

        $booking->status = 'pending';
        $booking->update($data);

        Notification::create([
            'user_id' => $booking->user_id,
            'title' => 'Booking Updated',
            'message' => "Your booking (#{$booking->id}) for room {$booking->room->name} from {$booking->check_in} to {$booking->check_out} has been updated.",
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Booking updated successfully',
            'booking' => $booking,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Booking $booking)
    {
        $user = Auth::user();

        if ($user->role !== 'admin' && $booking->user_id !== $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        if ($booking->status === 'canceled') {
            return response()->json([
                'status' => false,
                'message' => 'Booking is already canceled',
            ], 400);
        }

        $booking->status = 'canceled';
        $booking->save();

        return response()->json([
            'status' => true,
            'message' => 'Booking canceled successfully',
        ]);
    }

    public function bookedDates(Room $room)
    {
        $bookings = $room->bookings()
            ->whereDate('check_out', '>=', now())
	    ->where('status', '!=', 'cancelled')
            ->get(['id', 'check_in', 'check_out']);

        return response()->json([
            'status' => true,
            'booked' => $bookings
        ]);
    }
}
