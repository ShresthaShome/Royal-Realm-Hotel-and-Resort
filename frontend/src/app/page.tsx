"use client";

import FeaturedRooms from "@/components/home/FeaturedRooms";
import Hero from "@/components/home/Hero";
import { Star, Tag, Users } from "lucide-react";
import Link from "next/link";

const specialOffers = [
  {
    id: 1,
    title: "Weekend Getaway",
    description:
      "Book 2 nights and get 1 night free. Perfect for a quick escape!",
    icon: Tag,
  },
  {
    id: 2,
    title: "Early Bird Discount",
    description: "10% off for bookings made 30 days in advance. Plan and save!",
    icon: Tag,
  },
];

const guestReviews = [
  {
    id: 1,
    name: "Alice Johnson",
    review:
      "Amazing experience! The staff were super friendly and the rooms were spotless. Truly world-class service.",
    rating: 5,
  },
  {
    id: 2,
    name: "Mark Stevens",
    review:
      "Perfect location and very comfortable stay. Highly recommend this hotel! The breakfast was a highlight.",
    rating: 4,
  },
];

export default function page() {
  return (
    <main className="flex flex-col gap-24 pb-20 -mt-30 bg-linear-to-bl from-emerald-200 via-gray-100 to-indigo-200">
      <Hero />

      <section className="text-center max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
          Welcome to{" "}
          <span className="max-md:block text-emerald-600">
            The Royal Realm Hotel & Resort
          </span>
        </h2>
        <p className="text-gray-600 text-xl lg:text-2xl mb-8">
          Experience luxury and comfort like never before. Our hotel offers
          world-class amenities, exquisite rooms, and unforgettable hospitality,
          ensuring your stay is nothing short of memorable.
        </p>
        <Link
          href="/about"
          className="text-emerald-600 font-semibold text-lg hover:underline transition-colors"
        >
          Discover Our Story &rarr;
        </Link>
      </section>

      <FeaturedRooms />

      <hr className="max-w-6xl mx-auto border-gray-200" />

      <section className="bg-emerald-50 py-16 px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl lg:text-4xl font-bold mb-10 text-center text-gray-900">
          💰 Exclusive Special Offers
        </h2>
        <div className="flex flex-col md:flex-row gap-8 justify-center max-w-5xl mx-auto">
          {specialOffers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-xl shadow-xl p-8 text-center flex-1 transition-all duration-300 hover:shadow-2xl hover:border-emerald-500 border-2 border-transparent"
            >
              <offer.icon className="h-10 w-10 text-emerald-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {offer.title}
              </h3>
              <p className="text-gray-600 text-lg">{offer.description}</p>
            </div>
          ))}
        </div>
      </section>

      <hr className="max-w-6xl mx-auto border-gray-200" />

      <section className="px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl lg:text-4xl font-bold mb-10 text-center text-gray-900">
          ⭐ What Our Guests Say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {guestReviews.map((review) => (
            <div
              key={review.id}
              className="bg-white border border-gray-200 rounded-xl p-8 shadow-md transition-shadow duration-300 hover:shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < review.rating
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-gray-300"
                      }`}
                      fill={i < review.rating ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <p className="text-gray-700 italic leading-relaxed text-lg">
                  <Users className="h-5 w-5 inline-block mr-2 text-emerald-600" />
                  "{review.review}"
                </p>
              </div>
              <p className="mt-6 font-bold text-gray-900 text-right text-base">
                - {review.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      <hr className="max-w-6xl mx-auto border-gray-200" />

      <section className="text-center py-10">
        <h3 className="text-3xl font-semibold text-gray-800 mb-12">
          Ready for your unforgettable stay?
        </h3>
        <Link
          href="/rooms"
          className="bg-emerald-600 text-white font-extrabold text-xl px-10 py-5 rounded-full shadow-2xl hover:bg-emerald-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-emerald-300"
        >
          Book Your Stay Today!
        </Link>
      </section>
    </main>
  );
}
