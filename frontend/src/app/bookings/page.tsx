"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import {
  Calendar,
  Trash2,
  Repeat2,
  Loader2,
  Info,
  XCircle,
} from "lucide-react";
import { type Booking } from "@/types/app";
import toast from "react-hot-toast";
import Link from "next/link";
import BookingCalendar from "@/components/BookingCalendar";
import { DateRange } from "react-day-picker";
import { formatISO } from "date-fns";

const CancelModal = ({
  booking,
  onClose,
  onSuccess,
}: {
  booking: Booking;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [isCanceling, setIsCanceling] = useState(false);
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const token = Cookies.get("authToken");

  const handleCancel = async () => {
    setIsCanceling(true);

    console.log("booking", booking);

    try {
      const res = await axios.post(
        `${API_URL}/bookings/${booking.id}`,
        { status: "cancelled", _method: "PATCH" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("res.data.message", res.data.message);

      toast.success("Booking successfully cancelled.");
      onSuccess();
    } catch (err) {
      toast.error("Failed to cancel booking. Please try again.");
      console.log("err", err);
      setIsCanceling(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm">
        <h2 className="font-extrabold text-2xl text-red-700 flex items-center mb-4">
          <Trash2 className="w-6 h-6 mr-2" /> Confirm Cancellation
        </h2>
        <p className="text-gray-600 mb-6">
          Are you sure you want to cancel booking <b>ID {booking.id}</b>? This
          action cannot be undone and may incur fees.
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="flex items-center px-4 py-2 rounded-xl text-black bg-gray-300 hover:bg-gray-700 hover:text-white transition cursor-pointer"
            disabled={isCanceling}
          >
            Keep Booking
          </button>
          <button
            onClick={handleCancel}
            className="flex items-center px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50 cursor-pointer"
            disabled={isCanceling}
          >
            {isCanceling ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <XCircle className="w-5 h-5 mr-2" />
            )}
            {isCanceling ? "Canceling..." : "Yes, Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
};

const RescheduleModal = ({
  booking,
  onClose,
  onSuccess,
}: {
  booking: Booking;
  onClose: () => void;
  onSuccess: (check_in: string, check_out: string) => void;
}) => {
  const [dates, setDates] = useState<DateRange | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const token = Cookies.get("authToken");

  const handleSave = async () => {
    if (!dates?.from || !dates?.to) {
      return toast.error("Please select both check-in and check-out dates.");
    }

    setIsSaving(true);
    try {
      const res = await axios.post(
        `${API_URL}/bookings/${booking.id}`,
        {
          check_in: formatISO(dates.from),
          check_out: formatISO(dates.to),
          _method: "PATCH",
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success(`Booking ID ${booking.id} rescheduled successfully.`);
      onSuccess(dates.from.toString(), dates.to.toString());
      onClose();
    } catch (err) {
      toast.error("Failed to reschedule. Please check date availability.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="font-extrabold text-2xl text-indigo-700 flex items-center mb-6">
          <Repeat2 className="w-6 h-6 mr-2" /> Reschedule Booking
        </h2>

        <BookingCalendar
          roomSlug={booking.room!.slug}
          pricePerNight={booking.room!.price_per_night}
          onSelect={(r) => setDates(r)}
          bookingId={booking.id}
        />

        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-black bg-gray-300 hover:bg-gray-700 hover:text-white transition cursor-pointer"
            disabled={isSaving}
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-50 cursor-pointer"
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <Repeat2 className="w-5 h-5 mr-2" />
            )}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cancelId, setCancelId] = useState<number | null>(null);
  const [rescheduleId, setRescheduleId] = useState<number | null>(null);

  const token = Cookies.get("authToken");
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchBookings = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const fetchedBookings = res.data.bookings.map((b: Booking) => ({
        ...b,
        status: b.status || "confirmed",
      }));

      setBookings(fetchedBookings);
    } catch (err) {
      setError(
        "Failed to load your booking history. Please ensure the API is running correctly."
      );
      console.error("Booking fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [token, API_URL]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancelSuccess = () => {
    setBookings((prev) =>
      prev.map((b) => (b.id === cancelId ? { ...b, status: "canceled" } : b))
    );
    setCancelId(null);
  };

  const handleRescheduleSuccess = (newCheckIn: string, newCheckOut: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === rescheduleId
          ? {
              ...b,
              check_in: newCheckIn,
              check_out: newCheckOut,
              status: "confirmed",
            }
          : b
      )
    );
    setRescheduleId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="ml-3 text-xl font-medium text-gray-700">
          Loading bookings...
        </p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="max-w-xl mx-auto p-10 mt-20 text-center bg-red-50 border border-red-200 rounded-2xl shadow-lg">
        <XCircle className="w-10 h-10 mx-auto text-red-600 mb-4" />
        <h1 className="text-2xl font-bold text-red-800 mb-2">
          Authentication Required
        </h1>
        <p className="text-gray-600">
          Please{" "}
          <Link className="text-blue-500" href={"/login?redirect=bookings"}>
            sign in
          </Link>{" "}
          to view your reservations.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto p-10 mt-20 text-center bg-yellow-50 border border-yellow-200 rounded-2xl shadow-lg">
        <Info className="w-10 h-10 mx-auto text-yellow-600 mb-4" />
        <h1 className="text-2xl font-bold text-yellow-800 mb-2">
          Error Loading Data
        </h1>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={fetchBookings}
          className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition"
        >
          Retry Fetch
        </button>
      </div>
    );
  }

  return (
    <main className="w-full min-h-screen p-4 sm:p-6 lg:p-8 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-8 border-b-4 border-indigo-100 pb-3 flex items-center">
          <Calendar className="w-8 h-8 mr-3 text-indigo-600" /> My Bookings
        </h1>

        {bookings.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-2xl shadow-lg border border-gray-200">
            <Info className="w-8 h-8 mx-auto text-indigo-400 mb-4" />
            <p className="text-xl font-semibold text-gray-700">
              No active reservations found.
            </p>
            <p className="text-gray-500 mt-2">Time to book your next stay!</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((b) => (
              <div
                key={b.id}
                className={`p-5 bg-white rounded-2xl shadow-xl transition duration-300 hover:shadow-2xl border-l-8 ${
                  b.status === "cancelled"
                    ? "border-red-500 opacity-75"
                    : b.status === "pending"
                    ? "border-yellow-500"
                    : "border-indigo-600"
                }`}
              >
                <div className="flex justify-between items-start flex-col sm:flex-row">
                  <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 flex items-center">
                      {b.room?.name || "Unknown Room"}
                      <span className="text-base font-medium text-gray-500 ml-3">
                        (Room {b.room?.room_number || "N/A"})
                      </span>
                    </h2>
                    <p className="text-gray-600 mt-1">
                      Check-in: {new Date(b.check_in).toLocaleDateString()}
                      <span className="mx-2">→</span>
                      Check-out:
                      {new Date(b.check_out).toLocaleDateString()}
                    </p>
                    <p className="font-extrabold text-2xl text-indigo-700 mt-3">
                      ${b.total_price ?? 0}
                    </p>
                  </div>

                  <div className="mt-4 sm:mt-0 flex flex-col items-start sm:items-end gap-3">
                    <span
                      className={`px-4 py-1 text-sm font-bold uppercase tracking-wider rounded-full shadow ${
                        b.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : b.status === "cancelled"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {b.status}
                    </span>

                    {b.status === "confirmed" && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => setRescheduleId(b.id)}
                          className="flex items-center px-4 py-2 text-sm bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition shadow-md cursor-pointer"
                        >
                          <Repeat2 className="w-4 h-4 mr-1" /> Reschedule
                        </button>

                        <button
                          onClick={() => setCancelId(b.id)}
                          className="flex items-center px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 mr-1" /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {cancelId && (
        <CancelModal
          booking={bookings.find((b) => b.id === cancelId)!}
          onClose={() => setCancelId(null)}
          onSuccess={handleCancelSuccess}
        />
      )}

      {rescheduleId && (
        <RescheduleModal
          booking={bookings.find((b) => b.id === rescheduleId)!}
          onClose={() => setRescheduleId(null)}
          onSuccess={handleRescheduleSuccess}
        />
      )}
    </main>
  );
}
