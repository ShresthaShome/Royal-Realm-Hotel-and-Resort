"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Bed,
  Users,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  Home,
  Tag,
} from "lucide-react";
import { getAmenityIcon } from "@/lib/getAmenityIcon";
import axios from "axios";
import Loader from "@/app/loading";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination, Autoplay } from "swiper/modules";
import ReviewSection from "@/components/Reviews";
import { type Room } from "@/types/app";
import toast from "react-hot-toast";

interface StatusPillProps {
  status: "available" | "booked" | "maintenance";
}

const StatusPill: React.FC<StatusPillProps> = ({ status }) => {
  const statusMap = {
    available: {
      icon: CheckCircle,
      color: "text-green-600",
      text: "Available",
    },
    maintenance: { icon: Clock, color: "text-amber-600", text: "Maintenance" },
    booked: { icon: XCircle, color: "text-red-600", text: "Booked" },
  };

  const { icon: Icon, color, text } = statusMap[status] || statusMap.booked;

  return (
    <div className={`flex items-center gap-1.5 text-sm font-medium`}>
      <Icon className={`w-4 h-4 ${color}`} />
      <span className={`capitalize ${color}`}>{text}</span>
    </div>
  );
};

export default function page() {
  const { slug } = useParams();
  const router = useRouter();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRoom = useCallback(async () => {
    if (typeof slug !== "string" || !slug) {
      router.push("/404");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/rooms/${slug}`
      );
      const fetchedRoom = response.data.room;

      if (fetchedRoom) {
        setRoom(fetchedRoom);
      } else {
        router.push("/404");
      }
    } catch (error) {
      toast.error(`Failed to fetch room: ${error}`);
      router.push("/404");
    } finally {
      setLoading(false);
    }
  }, [slug, router]);

  useEffect(() => {
    fetchRoom();
  }, [fetchRoom]);

  if (loading) {
    return (
      <div className="w-full h-[70vh] flex justify-center items-center">
        <Loader />
      </div>
    );
  }

  if (!room) {
    return (
      <main className="w-full h-[70vh] flex flex-col justify-center items-center">
        <span className="text-red-500">
          <XCircle className="inline w-5 h-5 mr-2" />
          Room not found or data error.
        </span>
        <button
          onClick={() => router.push("/rooms")}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          Go to all rooms
        </button>
      </main>
    );
  }

  const {
    name,
    description,
    capacity,
    bed_count,
    price_per_night,
    status,
    images,
    amenities,
  } = room;

  const getImageUrl = (img: string) => {
    return img.startsWith("http")
      ? img
      : `${process.env.NEXT_PUBLIC_IMAGE_URL}/${img}`;
  };

  return (
    <main className="bg-linear-to-br bg-emerald-200 via-red-100 to-indigo-200 w-full mx-auto px-4 py-16 lg:px-32">
      <div className="flex flex-col lg:flex-row lg:gap-8">
        <div className="lg:w-full">
          <div className="flex items-center justify-between mb-6 border-b pb-3">
            <h1 className="text-4xl font-extrabold text-gray-800">{name}</h1>
            <StatusPill status={status as StatusPillProps["status"]} />
          </div>
          {images?.length > 0 && (
            <div className="mb-6 rounded-xl overflow-hidden shadow-lg">
              <Swiper
                modules={[Pagination, Autoplay]}
                pagination={{ clickable: true }}
                autoplay={{ delay: 3000 }}
                loop
                className="w-full h-auto min-h-10 lg:h-150"
              >
                {images.map((img: string, index: number) => (
                  <SwiperSlide key={index}>
                    <img
                      src={getImageUrl(img)}
                      alt={`Image ${index + 1} of ${name}`}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
        </div>
      </div>

      <div className="lg:flex lg:gap-8">
        <div className="lg:w-2/3">
          <h2 className="text-2xl font-semibold mb-3">Room Overview</h2>
          <p className="text-gray-700 leading-relaxed mb-6">{description}</p>

          <h3 className="text-xl font-semibold mb-3">Key Features</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 border rounded-lg bg-gray-50">
            <DetailItem
              Icon={Users}
              label={`${capacity} People`}
              color="text-blue-600"
            />
            <DetailItem
              Icon={Bed}
              label={`${bed_count} Separate Beds`}
              color="text-purple-600"
            />
            <DetailItem
              Icon={DollarSign}
              label={`$${price_per_night} / night`}
              color="text-green-600"
            />
            <DetailItem
              Icon={Home}
              label={`Room: ${room.room_number}`}
              color="text-indigo-600"
            />
            <DetailItem
              Icon={Tag}
              label={room.room_type}
              color="text-cyan-600"
            />
          </div>

          <div className="max-lg:hidden">
            <ReviewSection slug={slug as string} reviews={room.reviews ?? []} />
          </div>
        </div>

        <div className="mt-8 lg:mt-0 lg:w-1/3">
          {amenities?.length > 0 && (
            <div className="mb-6 p-4 border rounded-lg shadow-sm">
              <h3 className="text-xl font-semibold mb-3">Room Amenities</h3>
              <div className="flex flex-wrap gap-2 text-sm">
                {amenities.map((amenity) => {
                  const Icon = getAmenityIcon(amenity.icon);

                  return (
                    <span
                      key={`amenity-no-${amenity.id}`}
                      title={amenity.description}
                      className="px-3 py-1 flex items-center gap-1.5 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition"
                    >
                      <Icon className="w-4 h-4 text-gray-500" />
                      {amenity.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-6 bg-blue-50 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold mb-4 text-blue-700">
              Ready to Book?
            </h3>
            <button
              onClick={() => router.push(`/book/${slug}`)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-lg font-bold transition duration-200 shadow-lg hover:shadow-xl cursor-pointer"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>

      <div className="lg:hidden">
        <ReviewSection slug={slug as string} reviews={room.reviews ?? []} />
      </div>
    </main>
  );
}

interface DetailItemProps {
  Icon: React.ElementType;
  label: string;
  color: string;
}

const DetailItem: React.FC<DetailItemProps> = ({ Icon, label, color }) => (
  <div className="flex gap-2 items-center text-sm">
    <Icon className={`w-5 h-5 ${color}`} />
    <span className="text-gray-800 font-medium">{label}</span>
  </div>
);
