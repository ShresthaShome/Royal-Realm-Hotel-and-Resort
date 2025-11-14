<?php

namespace App\Http\Controllers;

use App\Models\Blog;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Blog $blog)
    {
        $comments = $blog->comments()
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => true,
            'comments' => $comments
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Blog $blog)
    {
        $user = auth('sanctum')->user();

        $data = $request->validate([
            'content' => 'required|string|max:1500'
        ]);

        $comment = Comment::create([
            'user_id' => $user->id,
            'blog_id' => $blog->id,
            'content' => $data['content'],
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Comment added',
            'comment' => $comment
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Comment $comment)
    {
        $user = $request->user();

        if ($user->id !== $comment->user_id && $user->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $data = $request->validate([
            'content' => 'required|string|max:1500'
        ]);

        $comment->content = $data['content'];
        $comment->save();

        return response()->json([
            'status' => true,
            'message' => 'Comment updated',
            'comment' => $comment
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Comment $comment)
    {
        $user = $request->user();

        if ($user->id !== $comment->user_id && $user->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $comment->delete();

        return response()->json([
            'status' => true,
            'message' => 'Comment deleted'
        ]);
    }
}
