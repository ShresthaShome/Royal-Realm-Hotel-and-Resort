"use client";

import { useEffect, useState } from "react";
// import axios from "axios";
import Link from "next/link";
import { data } from "@/../temp/RoomData";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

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
  amenities: { id: number; name: string }[];
  created_at: string;
  updated_at: string;
}

export default function page() {
  const [rooms, setRooms] = useState<Room[]>(data);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  //   useEffect(() => {
  //     const fetchRooms = async () => {
  //       try {
  //         const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/rooms`);
  //         setRooms(res.data.rooms);
  //         console.log(JSON.stringify(res.data.rooms));
  //       } catch (err) {
  //         console.error("Error fetching rooms:", err);
  //       } finally {
  //         setLoading(false);
  //       }
  //     };
  //     // fetchRooms();
  //   }, []);

  if (loading) return <p className="text-center mt-10">Loading rooms...</p>;

  return (
    <main className="container mx-auto p-4 bg-linear-to-br bg-emerald-200 via-red-100 to-indigo-200 w-full">
      <h1 className="text-4xl mb-6 lg:text-6xl lg:font-bold lg:px-40 lg:py-12">
        Ullas Shome's Hotel <br /> Rooms & Suites
      </h1>
      <div className="my-8 px-6 lg:px-40 flex flex-col items-center gap-6 w-full max-w-400">
        {rooms.map((room) => (
          <Link
            key={room.id}
            href={`/rooms/${room.slug}`}
            className="bg-gray-100 rounded-lg overflow-hidden shadow hover:shadow-lg transition p-8 w-full flex max-lg:flex-col lg:gap-8 lg:justify-center"
          >
            <img
              src={
                room.images?.length > 0
                  ? `${process.env.NEXT_PUBLIC_IMAGE_URL}/${room.images[0]}`
                  : "https://placehold.co/400x300"
              }
              alt={room.name}
              className="lg:w-1/2 w-full object-cover max-h-100"
            />

            <div className="p-4 px-0 lg:w-1/2 flex flex-col justify-between">
              <h2 className="text-3xl font-semibold my-3">
                {room.room_type} Room
              </h2>

              <div>
                <p className="text-gray-900">
                  Published Rate: ${room.price_per_night}/night
                </p>

                <p className="text-gray-900">
                  Maximum Occupancy: {room.capacity} guests
                </p>
              </div>

              <br />
              <p className="text-gray-900">{room.description}</p>
              <br />
              <div className="fle flex-col gap-4">
                <p className="text-gray-900 flex gap-3 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4"
                    viewBox="0 0 640 512"
                  >
                    <path d="M320 16a104 104 0 1 1 0 208 104 104 0 1 1 0-208zM96 88a72 72 0 1 1 0 144 72 72 0 1 1 0-144zM0 416c0-70.7 57.3-128 128-128 12.8 0 25.2 1.9 36.9 5.4-32.9 36.8-52.9 85.4-52.9 138.6l0 16c0 11.4 2.4 22.2 6.7 32L32 480c-17.7 0-32-14.3-32-32l0-32zm521.3 64c4.3-9.8 6.7-20.6 6.7-32l0-16c0-53.2-20-101.8-52.9-138.6 11.7-3.5 24.1-5.4 36.9-5.4 70.7 0 128 57.3 128 128l0 32c0 17.7-14.3 32-32 32l-86.7 0zM472 160a72 72 0 1 1 144 0 72 72 0 1 1 -144 0zM160 432c0-88.4 71.6-160 160-160s160 71.6 160 160l0 16c0 17.7-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32l0-16z" />
                  </svg>
                  {room.capacity}
                </p>

                <p className="text-gray-900 flex gap-3 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 576 512"
                  >
                    <path d="M32 32c17.7 0 32 14.3 32 32l0 224 224 0 0-128c0-17.7 14.3-32 32-32l160 0c53 0 96 43 96 96l0 224c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-64-448 0 0 64c0 17.7-14.3 32-32 32S0 465.7 0 448L0 64C0 46.3 14.3 32 32 32zm80 160a64 64 0 1 1 128 0 64 64 0 1 1 -128 0z" />
                  </svg>
                  {room.bed_count} King Bed
                </p>

                <p className="text-gray-900 flex gap-3 items-center">
                  {room.status === "available" ? (
                    <CheckCircle className="w-4 h-4 text-green-500 mt-1" />
                  ) : room.status === "unavailable" ? (
                    <XCircle className="w-4 h-4 text-red-500 mt-1" />
                  ) : (
                    <Clock className="w-4 h-4 text-yellow-500 mt-1" />
                  )}
                  {room.status}
                </p>
              </div>

              <div className="w-full my-4 flex gap-2 max-lg:flex-col items-center">
                <Button
                  onClick={() => router.push(`/book/${room.slug}`)}
                  className="max-lg:w-full min-w-40 max-w-80 h-13 bg-emerald-400 hover:bg-indigo-400 cursor-pointer font-bold text-md"
                >
                  Book Now
                </Button>

                <Button
                  onClick={() => router.push(`/rooms/${room.slug}`)}
                  className="max-lg:w-full min-w-40 max-w-80 h-13 bg-transparent text-indigo-700 hover:bg-emerald-200 cursor-pointer font-bold text-md"
                >
                  View Details
                </Button>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
