<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Gallery extends Model
{
    protected $fillable = [
        'caption',
        'description',
        'gallery',
        'category',
        'user_id',
        'image_path',
        'sort_order',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
