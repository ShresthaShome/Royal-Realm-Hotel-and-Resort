<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Models\User;
use Illuminate\Http\Request;

class StaffController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $staff = Staff::with('user:id,name,username,email')->get();

        return response()->json([
            'status' => true,
            'message' => 'Staff List Retrieved Successfully',
            'staff' => $staff
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $admin = $request->user();

        if ($admin->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Only admins can add staff.'
            ], 403);
        }

        $data = $request->validate([
            'user_id'    => 'required|exists:users,id|unique:staff,user_id',
            'department' => 'nullable|string|max:255',
            'position'   => 'nullable|string|max:255',
            'shift_start' => 'nullable|date_format:h:i A',
            'shift_end'  => 'nullable|date_format:h:i A',
            'duties'     => 'nullable|string',
        ]);

        $staff = Staff::create($data);

        return response()->json([
            'status' => true,
            'message' => 'Staff created successfully.',
            'staff' => $staff
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        $staff = $user->staff;

        if (!$staff) {
            return response()->json([
                'status' => false,
                'message' => 'Not a Staff.'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'staff' => $staff->load('user:id,name,username,email')
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, User $user)
    {
        $staff = $user->staff;

        if (!$staff) {
            return response()->json([
                'status' => false,
                'message' => 'Not a Staff.'
            ], 404);
        }

        $admin = $request->user();

        if ($admin->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Only admins can update staff.'
            ], 403);
        }

        $data = $request->validate([
            'department' => 'nullable|string|max:255',
            'position'   => 'nullable|string|max:255',
            'shift_start' => 'nullable|date_format:h:i A',
            'shift_end'  => 'nullable|date_format:h:i A',
            'duties'     => 'nullable|string',
        ]);

        $staff->update($data);

        return response()->json([
            'status' => true,
            'message' => 'Staff updated successfully.',
            'staff' => $staff
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        $staff = $user->staff;

        if (!$staff) {
            return response()->json([
                'status' => false,
                'message' => 'Not a Staff.'
            ], 404);
        }

        $admin = auth('sanctum')->user();

        if ($admin->role !== 'admin') {
            return response()->json([
                'status' => false,
                'message' => 'Only admins can delete staff.'
            ], 403);
        }

        $staff->delete();

        return response()->json([
            'status' => true,
            'message' => 'Staff deleted successfully.'
        ]);
    }
}
