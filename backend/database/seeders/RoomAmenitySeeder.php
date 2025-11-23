<?php

namespace Database\Seeders;

use App\Models\Room;
use App\Models\Amenity;
use Illuminate\Database\Seeder;

class RoomAmenitySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $rooms = Room::all();
        $amenities = Amenity::all();

        foreach ($rooms as $room) {
            $randomAmenities = $amenities->random(rand(5, 15))->pluck('id');

            $room->amenities()->sync($randomAmenities);
        }

        echo "Room-Amenity seeding completed.\n";
    }
}
