<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function roomReviews(Room $room)
    {
        return response()->json([
            'status' => true,
            'room' => $room->id,
            'reviews' => $room->reviews()->with('user:id,name,username')->get(),
        ]);
    }

    public function userReviews(User $user)
    {
        return response()->json([
            'status' => true,
            'user' => $user->id,
            'reviews' => $user->reviews()->with('room:id,name')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Room $room)
    {
        $user = auth('sanctum')->user();

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 401);
        }

        if (Review::where('user_id', $user->id)->where('room_id', $room->id)->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'You have already reviewed this room.',
            ], 409);
        }

        try {
            $data = $request->validate([
                'rating' => 'required|integer|min:1|max:5',
                'comment' => 'nullable|string',
            ]);
        } catch (ValidationException $e) {
            return response()->json(['status' => false, 'message' => 'Validation Error']);
        }

        $review = Review::create([
            'user_id' => $user->id,
            'room_id' => $room->id,
            'rating' => $data['rating'],
            'comment' => $data['comment'] ?? null,
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Review added successfully.',
            'review' => $review,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Review $review)
    {
        return response()->json([
            'status' => true,
            'review' => $review->load('user:id,name,username', 'room:id,name'),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Review $review)
    {
        $user = auth('sanctum')->user();

        if ($review->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        try {
            $data = $request->validate([
                'rating' => 'integer|min:1|max:5',
                'comment' => 'nullable|string',
            ]);
        } catch (ValidationException $e) {
            return response()->json(['status' => false, 'message' => 'Validation Error']);
        }

        $review->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Review updated successfully.',
            'review' => $review,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Review $review)
    {
        $user = auth('sanctum')->user();

        if ($review->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        $review->delete();

        return response()->json([
            'status' => true,
            'message' => 'Review deleted successfully.',
        ]);
    }
}
