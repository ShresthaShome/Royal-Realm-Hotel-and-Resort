"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import Loader from "@/app/loading";
import BookingCalendar from "@/components/BookingCalendar";
import { type Room } from "@/app/rooms/page";
import { differenceInDays } from "date-fns";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function BookingPage() {
  const router = useRouter();
  const slug = useParams()?.slug as string;

  const [user, setUser] = useState<any | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [range, setRange] = useState<any>(undefined);
  const [nights, setNights] = useState(0);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const token = Cookies.get("authToken");

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      if (!token) {
        setLoading(false);
        return;
      }

      await axios
        .get(`${API_URL}/user`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setUser(res.data))
        .catch(() => {
          Cookies.remove("authToken");
          setUser(null);
        });
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  useEffect(() => {
    axios
      .get(`${API_URL}/rooms/${slug}`)
      .then((res) => setRoom(res.data.room))
      .catch(() => router.push("/404"));
  }, [slug]);

  const handleBooking = async () => {
    if (!token) {
      toast.error("Please log in to book.");
      return router.push(`/login?redirect=book/${slug}`);
    }

    if (
      !range?.from ||
      !range?.to ||
      differenceInDays(range.to, range.from) <= 0
    ) {
      toast.error("Please select a valid date range.");
      return;
    }

    if (children + adults <= 0 || children + adults > room?.bed_count! * 2) {
      toast.error(
        `Please select number of guests within the limit of 1 to  ${
          room?.bed_count! * 2
        }.`
      );
      return;
    }

    setBookingLoading(true);

    try {
      const res = await axios.post(
        `${API_URL}/bookings`,
        {
          room_id: room?.id,
          check_in: range.from.toISOString().split("T")[0],
          check_out: range.to.toISOString().split("T")[0],
          guest_count: adults + children,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Booking Confirmed!");
      router.push(`/confirmation/${res.data.id}`);
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Booking failed, try another date."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (!user && !loading)
    return (
      <main className="w-full h-[80vh] flex flex-col justify-center items-center">
        <h1 className="text-3xl mb-4 font-semibold">Please log in to book.</h1>
        <button
          onClick={() =>
            router.push(`/login?redirect=${encodeURIComponent(usePathname())}`)
          }
          className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg cursor-pointer"
        >
          Login
        </button>
      </main>
    );

  if (bookingLoading || loading) return <Loader />;

  return (
    <main className="bg-linear-to-br from-emerald-50 via-gray-100 to-indigo-200 w-full lg:p-32 lg:pt-6 mx-auto p-6 bg-white rounded-xl shadow-lg">
      <div className="flex flex-col max-w-2xl p-4 border-green-300 mx-auto items-stretch">
        <h1 className="text-3xl font-bold mb-6 w-full text-center">
          Book {room?.name}
        </h1>

        <BookingCalendar
          roomSlug={slug}
          pricePerNight={room?.price_per_night}
          onSelect={(r, n) => {
            setRange(r);
            setNights(n);
          }}
        />

        <div className="grid grid-cols-2 gap-2 mt-6">
          <div className="p-2">
            <label className="font-medium">Adults</label>
            <input
              type="number"
              min={1}
              max={6}
              value={adults}
              onChange={(e) =>
                setAdults(Math.max(1, parseInt(e.target.value)) || 1)
              }
              className="w-full bg-gray-100 border-2 border-b-lime-400 rounded-lg p-2"
            />
          </div>
          <div className="p-2">
            <label className="font-medium">Children</label>
            <input
              type="number"
              min={0}
              max={6}
              value={children}
              onChange={(e) =>
                setChildren(Math.max(0, parseInt(e.target.value)) || 0)
              }
              className="w-full bg-gray-100 border-2 border-b-lime-400 rounded-lg p-2"
            />
          </div>
        </div>

        <span className="px-4 mt-3 text-gray-900">
          Max Guests: {(room?.bed_count as number) * 2}
        </span>

        <button
          disabled={bookingLoading}
          onClick={handleBooking}
          className="mt-8 bg-green-600 hover:bg-green-700 text-white w-auto px-6 mx-4 py-3 rounded-lg text-lg cursor-pointer"
        >
          {bookingLoading ? "Processing..." : "Confirm Booking"}
        </button>
      </div>
    </main>
  );
}
