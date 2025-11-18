<?php

namespace App\Http\Controllers;

use App\Models\Gallery;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GalleryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(string $gallery)
    {
        $images = Gallery::where('gallery', $gallery)->orderBy('sort_order')->get();

        return response()->json([
            'status' => true,
            'images' => $images
        ]);
    }

    public function user_images(User $user)
    {
        $images = $user->gallery_images();

        return response()->json([
            'status' => true,
            'images' => $images
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $admin = auth('sanctum')->user();

        if (!$admin || !$admin->isAdmin()) {
            return response()->json(['status' => false, 'message' => 'Only admins can upload images'], 403);
        }

        $data = $request->validate([
            'gallery' => 'required|string|max:255',
            'category' => 'nullable|string',
            'caption' => 'nullable|string',
            'description' => 'nullable|string',
            'images' => 'required|array',
            'images.*' => 'required|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        $createdImages = [];

        foreach ($request->file('images') as $image) {
            $path = $image->store('gallery/' . $data['gallery'], 'public');

            $createdImages[] = Gallery::create([
                'gallery' => $data['gallery'],
                'category' => $data['category'] ?? null,
                'caption' => $data['caption'] ?? null,
                'description' => $data['description'] ?? null,
                'user_id' => $admin->id,
                'image_path' => $path,
                'sort_order' => 0,
            ]);
        }

        return response()->json([
            'status' => true,
            'message' => 'Images uploaded successfully',
            'images' => $createdImages
        ]);
    }


    /**
     * Display the specified resource.
     */
    public function show(Gallery $image)
    {
        return response()->json([
            'status' => true,
            'image' => $image
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Gallery $image)
    {
        $admin = auth('sanctum')->user();

        if (!$admin->isAdmin()) {
            return response()->json(['status' => false, 'message' => 'Only admins can update'], 403);
        }

        $data = $request->validate([
            'caption' => 'nullable|string',
            'description' => 'nullable|string',
            'category' => 'nullable|string',
            'gallery' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
        ]);

        if ($request->hasFile('image')) {
            if (Storage::disk('public')->exists($image->image_path)) {
                Storage::disk('public')->delete($image->image_path);
            }

            $data['image_path'] = $request->file('image')->store('gallery/' . $image->gallery, 'public');
        }

        if (isset($data['gallery']) && $data['gallery'] !== $image->gallery) {
            $newPath = 'gallery/' . $data['gallery'] . '/' . basename($image->image_path);

            Storage::disk('public')->move($image->image_path, $newPath);

            $data['image_path'] = $newPath;
        }

        $image->update([
            'caption' => $data['caption'] ?? $image->caption,
            'description' => $data['description'] ?? $image->description,
            'gallery' => $data['gallery'] ?? $image->gallery,
            'category' => $data['category'] ?? $image->category,
            'image_path' => $data['image_path'] ?? $image->image_path,
        ]);


        return response()->json([
            'status' => true,
            'message' => 'Image updated',
            'image' => $image
        ]);
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Gallery $image)
    {
        $admin = auth('sanctum')->user();

        if (!$admin->isAdmin()) {
            return response()->json(['status' => false, 'message' => 'Only admins can delete'], 403);
        }

        Storage::disk('public')->delete($image->image_path);
        $image->delete();

        return response()->json([
            'status' => true,
            'message' => 'Image deleted'
        ]);
    }


    public function galleries()
    {
        $groups = Gallery::select('gallery', 'category')
            ->groupBy('gallery', 'category')
            ->orderBy('gallery')
            ->get();

        return response()->json([
            'status' => true,
            'galleries' => $groups
        ]);
    }
}
