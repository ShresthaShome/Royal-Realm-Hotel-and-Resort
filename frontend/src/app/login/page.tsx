"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useAppHook } from "@/context/AppProvider";
import Cookies from "js-cookie";
import Loader from "../loading";

export default function page() {
  const [emailOrUserOrPhone, setEmailOrUserOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const token = Cookies.get("authToken");

  const router = useRouter();
  const { login } = useAppHook();

  const redirect = useSearchParams().get("redirect")
    ? "/" + useSearchParams().get("redirect")
    : "/";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const status = await login(emailOrUserOrPhone, password);

    if (status) router.push(redirect);
  };

  useEffect(() => {
    if (token) {
      router.push(redirect);
    }
  }, [token]);

  if (token) return <Loader />;

  return (
    <main className="min-h-screen max-lg:pt-4 flex items-center justify-center bg-linear-to-br from-emerald-200 via-gray-100 to-blue-200 ">
      <div className="relative w-full max-w-md p-8 rounded-2xl bg-white/40 dark:bg-gray-900/40 backdrop-blur-md shadow-xl">
        <div className="flex justify-center mb-6">
          <Image
            src="https://placehold.co/80x80"
            alt="Logo"
            width={80}
            height={80}
            className="rounded-full shadow-md"
          />
        </div>

        <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">
          Welcome Back!
        </h2>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-8">
          Please login to continue
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Username / Email / Phone
            </label>
            <input
              type="text"
              required
              value={emailOrUserOrPhone}
              onChange={(e) => setEmailOrUserOrPhone(e.target.value)}
              placeholder="Enter your username or email address or phone number"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <p className="ml-4 text-gray700 dark:text-gray-300 mt-6 text-sm">
            <a
              href="/forgot-password"
              className="hover:underline font-semibold"
            >
              Forgot Password?
            </a>
          </p>

          <div className="w-full flex justify-center gap-2">
            <Button
              type="submit"
              onClick={handleSubmit}
              className=" hover:cursor-pointer py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-all duration-300 shadow-md min-h-11 w-1/3"
            >
              Login
            </Button>
            <Button
              type="button"
              className="hover:cursor-pointer w-1/3 py-2.5 rounded-lg bg-white hover:bg-gray-100 text-black font-semibold transition-all duration-300 shadow-md min-h-11 border-rose-600 border"
              onClick={() => router.push("/register")}
            >
              Register
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
