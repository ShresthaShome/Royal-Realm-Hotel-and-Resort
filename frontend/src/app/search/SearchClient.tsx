"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { type Room } from "@/types/app";
import RoomCard from "@/components/RoomCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function SearchClient() {
  const searchParams = useSearchParams();
  const query = searchParams.get("query")?.toLowerCase() || "";

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) return;

    const fetchRooms = async () => {
      try {
        const res = await axios.get(`${API_URL}/search?search=${query}`);
        setRooms(res.data.results || []);
        console.log("res.data", res.data);
      } catch (err) {
        console.error("Error fetching rooms:", err);
        setRooms([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [query]);

  if (!query)
    return (
      <main className="text-center py-20">
        <h2 className="text-lg text-gray-500">Please enter a search term.</h2>
      </main>
    );

  return (
    <main className="max-w-6xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">
        Search Results for "{query}"
      </h1>

      {loading ? (
        <p className="text-center text-gray-500">Searching rooms...</p>
      ) : rooms.length === 0 ? (
        <p className="text-center text-gray-500 text-lg">No rooms found 😢</p>
      ) : (
        <div className="flex flex-col gap-6">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </main>
  );
}
