<?php

namespace App\Http\Controllers;

use App\Models\Blog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BlogController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $blogs = Blog::with('user')->latest()->get();

        return response()->json([
            'status' => true,
            'blogs' => $blogs,
            'message' => 'Blogs retrieved successfully',
        ]);
    }

    public function userBlogs(User $user)
    {
        $authUser = auth('sanctum')->user();

        if ($user->id !== $authUser->id) {
            $blogs = Blog::where('user_id', $user->id)
                ->where('status', 'published')
                ->latest()
                ->get();

            return response()->json([
                'status' => true,
                'blogs' => $blogs,
                'message' => 'User blogs retrieved successfully',
            ]);
        }

        $blogs = Blog::where('user_id', $user->id)->latest()->get();

        return response()->json([
            'status' => true,
            'blogs' => $blogs,
            'message' => 'User blogs retrieved successfully',
        ]);
    }

    public function publishedBlogs()
    {
        $blogs = Blog::where('status', 'published')->with('user')->latest()->get();

        return response()->json([
            'status' => true,
            'blogs' => $blogs,
            'message' => 'Published blogs retrieved successfully',
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {

        $data = $request->validate([
            'title'   => 'required|string|max:255',
            'content' => 'required|string',
            'images'  => 'nullable|array',
            'images.*' => 'image|max:4096',
            'status'  => 'in:draft,published,archived'
        ]);

        $imagePaths = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $img) {
                $imagePaths[] = $img->store('blog_images', 'public');
            }
        }

        $blog = Blog::create([
            'user_id' => auth('sanctum')->id(),
            'title'   => $data['title'],
            'content' => $data['content'],
            'slug'    => Str::slug($data['title']) . '-' . uniqid(),
            'images'  => $imagePaths ? $imagePaths : null,
            'status'  => $data['status'] ?? 'draft',
        ]);

        return response()->json([
            'status' => true,
            'blog' => $blog,
            'message' => 'Blog created successfully',
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Blog $blog)
    {

        return response()->json([
            'status' => true,
            'blog' => $blog->load('user'),
            'message' => 'Blog retrieved successfully',
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Blog $blog)
    {
        $data = $request->validate([
            'title'   => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'images'  => 'nullable|array',
            'images.*' => 'image|max:4096',
            'status'  => 'in:draft,published,archived'
        ]);

        if (isset($data['title']) && $data['title'] !== $blog->title) {
            $blog->title = $data['title'];
            $data['slug'] = Str::slug($data['title']) . '-' . uniqid();
        }

        if ($request->hasFile('images')) {

            if (!empty($blog->images)) {
                foreach ($blog->images as $oldImg) {
                    if (Storage::disk('public')->exists($oldImg)) {
                        Storage::disk('public')->delete($oldImg);
                    }
                }
            }

            $newImages = [];
            foreach ($request->file('images') as $img) {
                $newImages[] = $img->store('blogs', 'public');
            }

            $data['images'] = $newImages;
        }

        $blog->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Blog updated successfully',
            'blog' => $blog,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Blog $blog)
    {
        if (!empty($blog->images)) {
            foreach ($blog->images as $img) {
                if (Storage::disk('public')->exists($img)) {
                    Storage::disk('public')->delete($img);
                }
            }
        }

        $blog->delete();

        return response()->json(['status' => true, 'message' => 'Blog deleted']);
    }
}
