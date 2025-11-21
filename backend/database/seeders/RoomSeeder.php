<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Room;
use Illuminate\Support\Str;

class RoomSeeder extends Seeder
{
    public function run()
    {
        Room::truncate();
        $roomTypes = ['Standard', 'Deluxe', 'Suite', 'Family'];
        $defaultImages = [
            'rooms/default1.jpg',
            'rooms/default2.jpg',
        ];


        for ($floor = 1; $floor <= 4; $floor++) {
            for ($i = 1; $i <= 5; $i++) {
                $type = $roomTypes[array_rand($roomTypes)];
                $roomNumber = $floor * 100 + $i;
                $name = "$type Room $roomNumber";
                Room::create([
                    'room_number' => $roomNumber,
                    'name' => $name,
                    'slug' => Str::slug($name) . '-' . Str::random(3),
                    'description' => "This is a comfortable $type room on floor $floor with all standard amenities.",
                    'capacity' => rand(1, ($type == 'Family' ? 6 : 2)),
                    'bed_count' => rand(1, ($type == 'Suite' ? 2 : 1)),
                    'room_type' => $type,
                    'price_per_night' => match ($type) {
                        'Standard' => rand(50, 80),
                        'Deluxe' => rand(100, 150),
                        'Suite' => rand(180, 250),
                        'Family' => rand(120, 200),
                        default => 80
                    },
                    'status' => 'available',
                    'images' => $defaultImages
                ]);
            }
        }
    }
}
