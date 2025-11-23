<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AmenitySeeder extends Seeder
{
    public function run()
    {
        DB::table('amenities')->truncate();

        $amenities = [
            [
                'name' => 'Wi-Fi',
                'icon' => 'Wifi',
                'description' => 'High-speed wireless internet available throughout the hotel.'
            ],
            [
                'name' => 'Air Conditioning',
                'icon' => 'Wind',
                'description' => 'Fully climate-controlled rooms with adjustable temperature.'
            ],
            [
                'name' => 'Flat-Screen TV',
                'icon' => 'Monitor',
                'description' => 'Modern LCD television with cable and streaming access.'
            ],
            [
                'name' => 'Mini Refrigerator',
                'icon' => 'Fridge',
                'description' => 'Personal mini-fridge for storing beverages and snacks.'
            ],
            [
                'name' => 'Room Service',
                'icon' => 'ConciergeBell',
                'description' => 'Order food and beverages directly to your room.'
            ],
            [
                'name' => 'Daily Housekeeping',
                'icon' => 'Brush',
                'description' => 'Rooms cleaned daily to maintain comfort and hygiene.'
            ],
            [
                'name' => 'Private Bathroom',
                'icon' => 'Bath',
                'description' => 'En-suite bathroom with modern fixtures and privacy.'
            ],
            [
                'name' => 'Hot Water',
                'icon' => 'Droplets',
                'description' => '24/7 supply of hot water for showers and use.'
            ],
            [
                'name' => 'Free Parking',
                'icon' => 'ParkingCircle',
                'description' => 'Complimentary parking available for all guests.'
            ],
            [
                'name' => 'Swimming Pool',
                'icon' => 'Swimming',
                'description' => 'Outdoor pool available for leisure and relaxation.'
            ],
            [
                'name' => 'Fitness Center',
                'icon' => 'Dumbbell',
                'description' => 'Gym equipped with cardio and strength-training machines.'
            ],
            [
                'name' => 'Spa & Wellness',
                'icon' => 'HeartPulse',
                'description' => 'Relaxation therapies, massages, and wellness services.'
            ],
            [
                'name' => 'Free Toiletries',
                'icon' => 'ToiletPaper',
                'description' => 'Complimentary shampoo, soap, and bathroom essentials.'
            ],
            [
                'name' => 'Hair Dryer',
                'icon' => 'Fan',
                'description' => 'Electric hair dryer included in the room.'
            ],
            [
                'name' => 'Coffee / Tea Maker',
                'icon' => 'Coffee',
                'description' => 'In-room electric kettle with coffee and tea supplies.'
            ],
            [
                'name' => 'In-Room Safe',
                'icon' => 'ShieldCheck',
                'description' => 'Secure digital locker for valuables.'
            ],
            [
                'name' => 'Wardrobe / Closet',
                'icon' => 'Shirt',
                'description' => 'Spacious wardrobe for clothes and luggage.'
            ],
            [
                'name' => 'Breakfast Included',
                'icon' => 'EggFried',
                'description' => 'Complimentary breakfast served daily.'
            ],
            [
                'name' => 'Restaurant',
                'icon' => 'UtensilsCrossed',
                'description' => 'On-site restaurant offering local and international cuisine.'
            ],
            [
                'name' => 'Bar / Lounge',
                'icon' => 'Wine',
                'description' => 'Relaxing lounge and bar with a selection of drinks.'
            ],
            [
                'name' => 'Lift / Elevator',
                'icon' => 'ArrowUpDown',
                'description' => 'Lift access to all floors for convenience.'
            ],
            [
                'name' => '24/7 Front Desk',
                'icon' => 'Contact',
                'description' => 'Reception always available for assistance.'
            ],
            [
                'name' => 'CCTV Security',
                'icon' => 'Cctv',
                'description' => 'Surveillance system for improved guest safety.'
            ],
            [
                'name' => 'Fire Extinguisher',
                'icon' => 'Flame',
                'description' => 'Safety equipment installed throughout the building.'
            ],
            [
                'name' => 'Laundry Service',
                'icon' => 'Shirt',
                'description' => 'Professional laundry and dry cleaning service.'
            ],
            [
                'name' => 'Iron & Ironing Board',
                'icon' => 'Iron',
                'description' => 'Available on request for guest use.'
            ],
            [
                'name' => 'Free Bottled Water',
                'icon' => 'Bottle',
                'description' => 'Complimentary drinking water supplied in rooms.'
            ],
            [
                'name' => 'Balcony',
                'icon' => 'Building2',
                'description' => 'Private balcony with seating area and view.'
            ],
            [
                'name' => 'Ocean / City View',
                'icon' => 'Binoculars',
                'description' => 'Rooms with stunning exterior views.'
            ],
            [
                'name' => 'Outdoor Activities',
                'icon' => 'Mountain',
                'description' => 'Hotel-organized tours, trekking, and activities.'
            ],
        ];

        DB::table('amenities')->insert($amenities);
    }
}
