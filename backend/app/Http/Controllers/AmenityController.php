<?php

namespace App\Http\Controllers;

use App\Models\Amenity;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AmenityController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json([
            'status' => true,
            'amenities' => Amenity::all(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin') {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        try {
            $data = $request->validate([
                'name' => 'required|string|max:255|unique:amenities,name',
                'icon' => 'nullable|string|max:255',
                'description' => 'nullable|string',
            ]);
        } catch (ValidationException $e) {
            return response()->json(['status' => false, 'message' => 'Validation Error']);
        }

        $amenity = Amenity::create($data);

        return response()->json([
            'status' => true,
            'message' => 'Amenity created successfully.',
            'amenity' => $amenity,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Amenity $amenity)
    {
        return response()->json([
            'status' => true,
            'amenity' => $amenity,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Amenity $amenity)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin') {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        try {
            $data = $request->validate([
                'name' => 'string|max:255|unique:amenities,name,' . $amenity->id,
                'icon' => 'nullable|string|max:255',
                'description' => 'nullable|string',
            ]);
        } catch (ValidationException $e) {
            return response()->json(['status' => false, 'message' => 'Validation Error']);
        }

        $amenity->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Amenity updated successfully.',
            'amenity' => $amenity,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Amenity $amenity)
    {
        $user = auth('sanctum')->user();

        if ($user->role !== 'admin') {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        $amenity->delete();

        return response()->json([
            'status' => true,
            'message' => 'Amenity deleted successfully.',
        ]);
    }
}
