<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Offer extends Model
{

    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'discount_amount',
        'discount_percent',
        'start_date',
        'end_date',
        'active',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'discount_amount' => 'decimal:2',
        'discount_percent' => 'decimal:2',
        'active' => 'boolean',
    ];

    // Many-to-many relationship with rooms
    public function rooms()
    {
        return $this->belongsToMany(Room::class, 'room_offer');
    }
}
