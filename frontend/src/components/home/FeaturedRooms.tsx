"use client";

import { Room } from "@/types/app";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function FeaturedRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/rooms`);
        setRooms(res.data.rooms);
      } catch (err) {
        toast.error(`Error fetching rooms: ${err}`);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  if (!loading)
    return (
      <section className="px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl lg:text-4xl font-bold mb-10 text-center text-gray-900">
          ✨ Our Featured Rooms
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[...rooms]
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map((room) => (
              <div
                key={room.id}
                onClick={() => router.push(`/rooms/${room.slug}`)}
                className="group border border-gray-100 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 bg-white transform hover:-translate-y-1 cursor-pointer"
              >
                <div className="relative w-full h-56">
                  <Image
                    src={
                      room.images?.length > 0
                        ? `${process.env.NEXT_PUBLIC_IMAGE_URL}/${room.images[0]}`
                        : "https://placehold.co/400x300"
                    }
                    alt={room.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600">
                    {room.name}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4">
                    {room.description}
                  </p>
                  <p className="text-emerald-700 font-extrabold text-xl">
                    ${room.price_per_night}/night
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/book/${room.slug}`);
                    }}
                    className="mt-4 inline-block text-sm text-white bg-emerald-600 py-2 px-4 rounded-full hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    Book Now!
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>
    );
}
