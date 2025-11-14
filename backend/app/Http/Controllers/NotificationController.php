<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $notifications = $user->notifications()->orderBy('created_at', 'desc')->get();

        return response()->json([
            'status' => true,
            'message' => 'Notifications retrieved successfully',
            'notifications' => $notifications,
        ]);
    }

    public function markAsRead(Notification $notification, Request $request)
    {
        $user = $request->user();

        if ($notification->user_id !== $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $notification->read = true;
        $notification->save();

        return response()->json([
            'status' => true,
            'message' => 'Notification marked as read',
            'notification' => $notification,
        ]);
    }

    public function destroy(Notification $notification, Request $request)
    {
        $user = $request->user();

        if ($notification->user_id !== $user->id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $notification->delete();

        return response()->json([
            'status' => true,
            'message' => 'Notification deleted successfully',
        ]);
    }
}
