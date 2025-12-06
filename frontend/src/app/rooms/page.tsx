"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Loader from "../loading";
import { type Room } from "@/types/app";
import RoomCard from "@/components/RoomCard";
import toast from "react-hot-toast";

export default function page() {
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) return <Loader />;

  return (
    <main className="container mx-auto p-4 bg-linear-to-br bg-emerald-200 via-red-100 to-indigo-200 w-full">
      <h1 className="text-4xl mb-6 lg:text-6xl lg:font-bold lg:px-40 lg:py-12">
        The Royal Realm Hotel <br /> Rooms & Suites
      </h1>
      <div className="my-8 px-6 lg:px-40 flex flex-col items-center gap-6 w-full max-w-400">
        {rooms?.map((room) => (
          <RoomCard room={room} key={`room-${room.id}`} />
        ))}
      </div>
    </main>
  );
}
