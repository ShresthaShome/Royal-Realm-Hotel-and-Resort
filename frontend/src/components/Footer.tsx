"use client";

import Image from "next/image";
import Link from "next/link";
import { Facebook, Youtube, Instagram } from "lucide-react";
import toast from "react-hot-toast";

export default function Footer() {
  return (
    <footer className="bg-gray-100 text-black px-6 md:px-20 py-12 space-y-12">
      <div className="flex justify-start lg:justify-center w-full flex-col lg:flex-row gap-10 border-b py-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl">Sign Up For Newsletters</h1>

          <p>Get E-mail updates about our latest services and special offers</p>
        </div>

        <div className="flex gap-1 w-auto">
          <input
            name="subscribe"
            type="email"
            placeholder="Enter your email"
            required
            className="px-4 py-2 border border-gray-300 rounded-md h-full max-w-full min-w-100 min-h-15"
          />

          <input
            name="subscribe"
            type="submit"
            className="bg-indigo-900 text-white px-4 py-2 rounded-md min-h-15 min-w-30 cursor-pointer"
            value={"Subscribe"}
            onClick={() => toast.success("Subscribed Successfully")}
          />
        </div>
      </div>
      <div className="flex flex-col lg:flex-row justify-between gap-10">
        <div className="lg:max-w-1/2 w-full flex justify-center">
          <Image
            src={"/logo.png"}
            width={566}
            height={336}
            alt="Hotel Logo"
            className="object-cover h-auto w-auto"
            priority
          />
        </div>
        <div className="flex flex-col gap-4 lg:w-1/2 max-lg:text-center">
          <h1 className="text-3xl">Ammenities include:</h1>

          <div className="flex flex-col text-xl max-lg:text-center gap-2 lg:grid lg:grid-cols-2 lg:gap-4">
            <ul className="space-y-2">
              <li>Free Wi-Fi</li>
              <li>Swimming Pool</li>
              <li>Restaurant & Bar</li>
              <li>Fitness Center</li>
              <li>Spa & Massage</li>
            </ul>
            <ul className="space-y-2">
              <li>Room Service</li>
              <li>Laundry Service</li>
              <li>Conference Hall</li>
              <li>Airport Pickup</li>
              <li>24x7 Support</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between items-center gap-6 border-t border-gray-700 pt-8">
        <div className="flex gap-6 border-b pb-3 w-full justify-center">
          <Link href="#" className="transition">
            <Facebook className="w-6 h-6" />
          </Link>
          <Link href="#" className="transition">
            <Youtube className="w-6 h-6" />
          </Link>
          <Link href="#" className="transition">
            <Instagram className="w-6 h-6" />
          </Link>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-sm lg:text-base">
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/rooms">Rooms</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms">Terms & Conditions</Link>
          <Link href="/refund-policy">Refund Policy</Link>
        </div>
      </div>

      <div className="text-center text-gray-500 text-sm border-t border-gray-700 pt-6">
        Copyright © 2025{" "}
        <Link href={"https://github.com/ShresthaShome"}>Ullas Shome</Link>. All
        Rights Reserved.
      </div>
    </footer>
  );
}
