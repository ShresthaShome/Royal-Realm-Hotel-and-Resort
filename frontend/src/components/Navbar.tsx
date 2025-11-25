"use client";

import axios from "axios";
import { Menu, Search, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  const [hideNav, setHideNav] = useState(false);
  const [query, setQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const lastScrollRef = useRef(0);
  const lastPathRef = useRef(pathname);

  const [username, setUsername] = useState<string | null>(null);
  const [isLoadingUsername, setIsLoadingUsername] = useState(false);

  const token = Cookies.get("authToken") || null;
  const usernameCookie = Cookies.get("username") || null;

  useEffect(() => {
    setIsLoadingUsername(true);
    const getUser = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUsername(res.data.username || null);
        Cookies.set("username", res.data.username || null);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoadingUsername(false);
      }
    };

    if (usernameCookie) setUsername(usernameCookie);

    if (token && !usernameCookie) getUser();
    else {
      if (username) setUsername(username);
      setIsLoadingUsername(false);
    }
  }, [token]);

  // useEffect(() => {
  //   if (pathname !== "/search") {
  //     lastPathRef.current = pathname;
  //     setQuery("");
  //   }
  // }, [pathname]);

  // useEffect(() => {
  //   if (!lastPathRef.current) return;

  //   const timer = setTimeout(() => {
  //     const trimmed = query.trim();

  //     if (trimmed === "" && pathname !== lastPathRef.current) {
  //       router.push(lastPathRef.current);
  //     } else {
  //       const target = `/search?q=${encodeURIComponent(trimmed)}`;
  //       if (pathname !== target) {
  //         router.push(target);
  //       }
  //     }
  //   }, 300);

  //   return () => clearTimeout(timer);
  // }, [query, pathname, router]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;

      setScrolled(currentScroll > 0);

      if (currentScroll > lastScrollRef.current && currentScroll > 150) {
        setHideNav(true);
      } else {
        setHideNav(false);
      }

      lastScrollRef.current = currentScroll;
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/rooms", label: "Rooms" },
    { href: "/about", label: "About Us" },
    { href: "/blogs", label: "Insights" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <nav
      className={`fixed mt-0 top-0 left-0 w-full z-500 transition-all duration-500 backdrop-blur-md flex flex-col justify-around min-h-30 gap-3 my-3 items-center group ${
        isMenuOpen
          ? "bg-white text-black"
          : `hover:bg-white/90 hover:shadow-lg ${
              !scrolled
                ? "bg-transparent text-white"
                : "bg-white shadow-lg text-black"
            } ${hideNav ? "max-lg:-translate-y-full" : "translate-y-0"}`
      }`}
    >
      <div className="flex w-full lg:w-4/5 justify-between items-center px-4 lg:px-0">
        <Link href="/" className="order-2 lg:order-1 py-2 px-2 pt-4">
          <Image
            src="https://placehold.co/70x90"
            alt="Hotel Logo"
            width={70}
            height={90}
            unoptimized
          />
        </Link>

        <div className="hidden lg:flex justify-around w-1/2 order-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${
                pathname === link.href
                  ? `${
                      !scrolled
                        ? "text-black group-hover:text-black"
                        : "text-black"
                    } underline`
                  : "text-emerald-600"
              } hover:underline decoration-2 decoration-red-500 underline-offset-6 text-sm font-medium`}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:flex justify-center items-center gap-6 order-3">
          <div className="relative max-w-sm">
            <input
              type="text"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="rounded-3xl border border-blue-500 h-9 p-5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:bg-gray-300 outline-none bg-transparent pr-12 text-sm text-gray-800"
            />
            <Search className="absolute right-3 top-2.5 h-4 w-5 text-gray-800" />
          </div>

          {isLoadingUsername ? (
            <></>
          ) : username ? (
            <Link
              href={`/@${username}`}
              className={`text-gray-800 hover:text-gray-900 flex gap-1 items-center justify-center text-sm font-medium ${
                !scrolled ? "text-white group-hover:text-black" : "text-black"
              } mt-2`}
            >
              <UserRound
                className={`h-6 w-6 mb-2 text-gray-700 ${
                  !scrolled ? "text-white group-hover:text-black" : "text-black"
                } mt-2`}
              />
              {username}
            </Link>
          ) : (
            <Link
              href={"/login"}
              className={`text-gray-800 hover:text-gray-900 flex gap-1 items-center justify-center text-sm font-medium ${
                !scrolled ? "group-hover:text-black" : "text-black"
              }`}
            >
              <UserRound
                className={`h-6 w-6 mb-2 text-gray-700 ${
                  !scrolled ? "group-hover:text-black" : "text-black"
                } mt-2`}
              />
              Login
            </Link>
          )}
        </div>

        <button
          className={`lg:hidden p-2 text-gray-800 hover:text-gray-900 order-3 ${
            !scrolled ? "bg-transparent text-white" : "text-black"
          } hover:text-black hover:cursor-pointer`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6 text-black" />
          ) : (
            <Menu className="h-6 w-6 group-hover:text-black" />
          )}
        </button>
      </div>

      <div
        className={`lg:hidden fixed top-30 left-0 w-full h-[calc(100vh-7rem)] bg-white shadow-lg transition-all duration-300 overflow-y-auto ${
          isMenuOpen ? "opacity-100" : "opacity-0 hidden"
        } flex flex-col items-center py-4 px-4 space-y-4`}
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`${
              pathname === link.href ? "text-black font-bold" : "text-gray-600"
            } hover:text-red-500 text-lg w-full py-2 px-2`}
            onClick={() => setIsMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}

        {isLoadingUsername ? (
          <></>
        ) : username ? (
          <Link
            href={`/@${username}`}
            className="text-gray-800 flex gap-2 items-center px-2 text-lg font-medium border-b pb-4 w-full hover:text-red-500"
            onClick={() => setIsMenuOpen(false)}
          >
            {username}
          </Link>
        ) : (
          <Link
            href="/login"
            className="text-gray-800 flex gap-2 items-center px-2 text-lg font-medium border-b pb-4 w-full hover:text-red-500"
            onClick={() => setIsMenuOpen(false)}
          >
            Login
          </Link>
        )}

        <div className="relative w-4/5">
          <input
            type="text"
            placeholder="Search for rooms or blog posts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="rounded-xl h-10 p-4 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-gray-100 w-full pr-12 text-sm text-gray-800"
          />
          <Search className="absolute right-3 top-3 h-4 w-5 text-gray-800" />
        </div>
      </div>
    </nav>
  );
}
