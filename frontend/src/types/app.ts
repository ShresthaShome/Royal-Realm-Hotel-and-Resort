export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  profile_picture: string;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  user: User;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

interface Amenity {
  id: number;
  name: string;
  icon: string;
  description: string;
}

export interface Room {
  id: number;
  room_number: number;
  name: string;
  slug: string;
  description: string;
  capacity: number;
  bed_count: number;
  room_type: string;
  price_per_night: number;
  status: "available" | "unavailable" | "maintenance";
  images: string[];
  amenities: Amenity[];
  reviews?: Review[];
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  room: {
    name: string;
    room_number: string;
  };
  check_in: string;
  check_out: string;
  status: string;
  total_price?: number;
}
