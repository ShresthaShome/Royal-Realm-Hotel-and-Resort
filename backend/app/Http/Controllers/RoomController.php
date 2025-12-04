<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class RoomController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {

        $rooms = Room::with('amenities')->latest()->get();

        return response()->json([
            'status' => true,
            'message' => 'Rooms fetched successfully',
            'rooms' => $rooms
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {

        try {
            $data = $request->validate([
                'room_number' => 'required|integer|unique:rooms,room_number',
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'capacity' => 'integer|min:1|max:6',
                'bed_count' => 'integer|min:1|max:6',
                'room_type' => 'nullable|string|max:100',
                'price_per_night' => 'required|numeric|min:0',
                'status' => 'in:available,maintenance,unavailable',
                'images' => 'array|nullable',
                'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
                'amenity_ids' => 'array|nullable',
                'amenity_ids.*' => 'integer|exists:amenities,id'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        }

        $data['slug'] = Str::slug($data['name']) . '-' . Str::random(3);

        $uploadedImages = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $uploadedImages[] = $image->store('rooms', 'public');
            }
        }
        $data['images'] = $uploadedImages;

        $room = Room::create($data);

        if (isset($data['amenity_ids'])) {
            $room->amenities()->sync($data['amenity_ids']);
        }

        return response()->json([
            'status' => true,
            'message' => 'Room created successfully',
            'room' => $room
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Room $room)
    {
        if (!$room) {
            return response()->json([
                'status' => false,
                'message' => 'Room not found'
            ], 404);
        }

        $room->load('amenities', 'reviews.user');

        return response()->json([
            'status' => true,
            'message' => 'Room details fetched',
            'room' => $room
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Room $room)
    {
        if (!$room) {
            return response()->json(['status' => false, 'message' => 'Room not found'], 404);
        }

        try {
            $data = $request->validate([
                'name' => 'string|max:255',
                'description' => 'nullable|string',
                'capacity' => 'integer|min:1',
                'bed_count' => 'integer|min:1',
                'room_type' => 'nullable|integer|max:100',
                'price_per_night' => 'numeric|min:0',
                'status' => 'in:available,maintenance,unavailable',
                'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:4096',
                'amenity_ids' => 'array|nullable',
                'amenity_ids.*' => 'integer|exists:amenities,id'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'Validation Error',
            ], 422);
        }

        if ($request->hasFile('images')) {
            foreach ($room->images ?? [] as $oldImage) {
                if (Storage::disk('public')->exists($oldImage)) {
                    Storage::disk('public')->delete($oldImage);
                }
            }

            $uploadedImages = [];
            foreach ($request->file('images') as $image) {
                $uploadedImages[] = $image->store('rooms', 'public');
            }
            $data['images'] = $uploadedImages;
        }

        if (isset($data['name']) && $data['name'] !== $room->name) {
            $data['slug'] = Str::slug($data['name']) . '-' . Str::random(3);
        }

        $room->update($data);

        if (isset($data['amenity_ids'])) {
            $room->amenities()->sync($data['amenity_ids']);
        }

        return response()->json([
            'status' => true,
            'message' => 'Room updated successfully',
            'room' => $room
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Room $room)
    {
        if (!$room) {
            return response()->json(['status' => false, 'message' => 'Room not found'], 404);
        }

        collect($room->images ?? [])->each(function ($image) {
            if (Storage::disk('public')->exists($image)) {
                Storage::disk('public')->delete($image);
            }
        });


        $room->amenities()->detach();
        $room->delete();

        return response()->json([
            'status' => true,
            'message' => 'Room deleted successfully'
        ]);
    }

    // GET /api/rooms?search=deluxe
    public function search(Request $request)
    {
        $search = $request->query('search');

        $rooms = Room::when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('description', 'LIKE', "%{$search}%")
                        ->orWhere('room_type', 'LIKE', "%{$search}%")
                        ->orWhere('price_per_night', 'LIKE', "%{$search}%");
                });

                $query->orWhereHas('amenities', function ($q) use ($search) {
                    $q->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('description', 'LIKE', "%{$search}%");
                });

                $query->orWhereHas('reviews', function ($q) use ($search) {
                    $q->where('comment', 'LIKE', "%{$search}%");
                });
            })
            ->get();

        return response()->json(['results' => $rooms]);
    }
}
