<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Staff extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'department',
        'position',
        'shift_start',
        'shift_end',
        'duties',
    ];

    // Inverse of User relation
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
