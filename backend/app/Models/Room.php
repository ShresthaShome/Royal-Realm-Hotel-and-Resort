<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $fillable = [
        'room_number',
        'name',
        'slug',
        'description',
        'capacity',
        'bed_count',
        'room_type',
        'price_per_night',
        'status',
        'images',
    ];

    protected $casts = [
        'images' => 'array',
    ];

    public function amenities()
    {
        return $this->belongsToMany(Amenity::class, 'room_amenity');
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function offers()
    {
        return $this->belongsToMany(Offer::class, 'room_offer');
    }
}
