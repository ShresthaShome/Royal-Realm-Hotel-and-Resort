"use client";

import { useState, useEffect } from "react";
import { DayPicker, DateRange } from "react-day-picker";
import { addDays, differenceInDays } from "date-fns";
import axios from "axios";
import toast from "react-hot-toast";
import "react-day-picker/style.css";
import Cookies from "js-cookie";
import { Booking } from "@/types/app";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface BookingCalendarProps {
  roomSlug: string;
  pricePerNight?: number;
  onSelect: (range: DateRange | undefined) => void;
  bookingId?: number;
}

function getNextAvailableDate(startDate: Date, disabledDates: Date[]): Date {
  const next = new Date(startDate);

  while (true) {
    const iso = next.toISOString().split("T")[0];

    const isDisabled = disabledDates.some(
      (d) => d.toISOString().split("T")[0] === iso
    );

    if (!isDisabled) return next;

    next.setDate(next.getDate() + 1);
  }
}

export default function BookingCalendar({
  roomSlug,
  pricePerNight = 0,
  onSelect,
  bookingId,
}: BookingCalendarProps) {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 1),
  });
  const [disabledRanges, setDisabledRanges] = useState<DateRange[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();

  const calculateNights = (r: DateRange | undefined) => {
    if (!r?.from || !r?.to) return 0;
    return differenceInDays(r.to, r.from);
  };

  useEffect(() => {
    const fetchUnavailable = async () => {
      try {
        const res = await axios.get(`${API_URL}/bookings/room/${roomSlug}`, {
          headers: { Authorization: `Bearer ${Cookies.get("authToken")}` },
        });

        if (!res.data.booked) return;

        let bookings = res.data.booked as Booking[];
        if (bookingId) bookings = bookings.filter((x) => x.id !== bookingId);

        const mapped = bookings.map((b: any) => ({
          from: new Date(b.check_in),
          to: new Date(b.check_out),
        }));

        setDisabledRanges(mapped);

        const disabled: Date[] = [];

        mapped.forEach((b: any) => {
          let d = new Date(b.from!);
          const end = new Date(b.to!);

          while (d <= end) {
            disabled.push(new Date(d));
            d.setDate(d.getDate() + 1);
          }
        });

        const startDate = getNextAvailableDate(today, disabled);
        let endDate = getNextAvailableDate(addDays(startDate, 1), disabled);

        if (differenceInDays(endDate, startDate) > 1) endDate = startDate;

        setRange({
          from: startDate,
          to: endDate,
        });
      } catch (err) {
        toast.error("Unable to load booked dates.");
      } finally {
        setLoading(false);
      }
    };
    fetchUnavailable();
  }, [roomSlug]);

  useEffect(() => {
    onSelect(range);
  }, [range]);

  return (
    <div className="p-4 rounded-xl shadow-xl bg-white border">
      <h2 className="text-xl font-semibold mb-3 text-gray-700">
        Select Range for Check In and Check Out
      </h2>

      {!loading && (
        <div className="transition-all flex flex-col justify-center items-center">
          <DayPicker
            mode="range"
            captionLayout="dropdown"
            startMonth={today}
            endMonth={addDays(today, 30 * 12 * 5)}
            selected={range}
            onSelect={setRange}
            disabled={[{ before: today }, ...disabledRanges]}
            weekStartsOn={6}
            excludeDisabled
            modifiersClassNames={{
              selected: "bg-indigo-600 text-emerald-600 font-bold",
            }}
            className="rounded-xl shadow-lg w-auto border p-4"
            required
          />
        </div>
      )}

      {range?.from && range?.to && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-gray-700">
            <strong>Check-in:</strong> {range.from.toDateString()}
          </p>
          <p className="text-gray-700">
            <strong>Check-out:</strong> {range.to.toDateString()}
          </p>
          <p className="text-gray-800 font-semibold mt-1">
            Nights: {calculateNights(range)}
          </p>
          {pricePerNight > 0 && (
            <p className="text-green-700 font-bold">
              Total Price: ${calculateNights(range) * pricePerNight}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
