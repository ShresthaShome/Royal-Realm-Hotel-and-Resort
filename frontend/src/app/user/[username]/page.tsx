"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";
import { Booking, User } from "@/types/app";
import Loader from "@/app/loading";
import NotFound from "@/app/not-found";
import { Camera } from "lucide-react";
import Link from "next/link";
import { useAppHook } from "@/context/AppProvider";

const token = Cookies.get("authToken");

export default function page() {
  const params = useParams();
  const rawUsernameSegment = Array.isArray(params.username)
    ? params.username[0]
    : params.username;

  const profileUsername = useMemo(() => {
    if (typeof rawUsernameSegment === "string") {
      if (rawUsernameSegment.startsWith("@"))
        return rawUsernameSegment.substring(1);
      if (rawUsernameSegment.startsWith("%40"))
        return rawUsernameSegment.substring(3);
    }
    return "fallback";
  }, [rawUsernameSegment]);

  const [initUser, setInitUser] = useState<Partial<User> | null>(null);
  const [user, setUser] = useState<Partial<User> | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "history">("details");

  const [password, setPassword] = useState({
    new: "",
    confirm: "",
  });

  const { refresh, user: authUser } = useAppHook();
  const [username, setUsername] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const router = useRouter();

  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_URL;

  useEffect(() => {
    setUsername(authUser?.username || "");
  }, [authUser]);

  const isProfileOwner = useMemo(() => {
    return initUser && username && initUser.username === username;
  }, [initUser, username]) as boolean;

  const fetchProfileData = async () => {
    setLoading(true);

    if (profileUsername === "fallback") {
      setLoading(false);
      setInitUser(null);
      setUser(null);
      return;
    }

    try {
      const profileData = (await axios.get(`${API_URL}/@${profileUsername}`))
        .data.user as User;

      if (!profileData) {
        setInitUser(null);
        setUser(null);
        setLoading(false);
        return;
      }

      setInitUser(profileData);
      setUser(profileData);

      if (profileData.profile_picture) {
        setUser((prev) => ({
          ...prev,
          profile_picture: `${IMAGE_URL}/${profileData.profile_picture}`,
        }));
      }

      if (profileData.username === username && token) {
        const res = await axios.get(`${API_URL}/bookings`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setBookings(res.data.bookings || []);
      } else {
        setBookings([]);
      }
    } catch (err) {
      toast.error(`Failed to load user profile.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profileUsername) {
      fetchProfileData();
    }
  }, [profileUsername, token, username]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      if (file.size >= 4096 * 1024) {
        toast.error("Please select an image under 4MB");
        return;
      }

      setSelectedFile(file);

      const reader = new FileReader();
      reader.onloadend = () =>
        setUser((prev) =>
          prev ? { ...prev, profile_picture: reader.result as string } : prev
        );

      reader.readAsDataURL(file);
    }
  };

  const handleUserChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!token) return toast.error("Authentication required to save.");

    try {
      setLoading(true);

      let userData = {
        ...user,
      } as any;

      delete userData["profile_picture"];

      if (password.new || password.confirm)
        if (password.new !== password.confirm)
          return toast.error("Passwords do not match.");
        else if (password.new.length < 8)
          return toast.error("Password must be at least 8 characters.");
        else
          userData = {
            ...userData,
            password: password.new,
            password_confirmation: password.confirm,
          };

      if (selectedFile)
        userData = {
          ...userData,
          profile_picture: selectedFile,
        };

      const res = await axios.post(
        `${API_URL}/@${profileUsername}`,
        { ...userData, _method: "PATCH" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (!res.data.status)
        return toast.error(`Profile data is wrong. ${res.data.message}`);

      if (res.data.status && res.data.user.username !== username) {
        refresh();
      }

      setPassword({ new: "", confirm: "" });
      setEditing(false);
      toast.success("Profile updated successfully!");

      if (res.data.user.username !== username)
        return router.push(`/user/@${res.data.user.username}`);
      router.refresh();
    } catch (err) {
      toast.error("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  if (profileUsername === "fallback") {
    return <NotFound />;
  }

  if (!user) {
    return (
      <div className="max-w-md w-full p-8 bg-white shadow-2xl rounded-xl border border-yellow-300 transform mx-auto">
        <div className="flex justify-center mb-6">
          <svg
            className="w-12 h-12 text-yellow-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            ></path>
          </svg>
        </div>

        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-2">
          User Not Found
        </h2>

        <p className="text-center text-lg text-gray-600 mb-6">
          We couldn't load your profile or booking history at this moment. This
          may or may not be due to an issue on our server. It might be because
          the person you're looking for doesn't exist. In that case please look
          for a different user.
        </p>

        <div className="p-4 bg-yellow-50 rounded-lg text-sm text-yellow-800 border border-yellow-200 mb-6">
          <p className="font-semibold mb-1">
            Status Code: 404 (Person Not Found)
          </p>
          <p>
            Please wait a few minutes and try clicking the button below to
            reload the page. Or go to <Link href={"/"}>home page</Link> or{" "}
            <Link href={"/login?redirect=user"}>login page</Link>.
          </p>
        </div>

        <div className="flex justify-center">
          <button
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto px-6 py-3 text-lg font-bold text-white bg-indigo-600 rounded-xl shadow-lg hover:bg-indigo-700 transition duration-150 transform hover:scale-[1.03] focus:outline-none focus:ring-4 focus:ring-indigo-300 cursor-pointer"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="w-full h-full min-h-screen p-4 bg-linear-to-br from-emerald-200 via-gray-100 to-blue-200">
      <div className="my-4 sm:my-6 lg:my-8 max-w-6xl mx-auto rounded-2xl shadow-xl overflow-hidden bg-linear-to-bl bg-white">
        <div className="p-6 sm:p-10 border-b border-gray-200 bg-transparent flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="flex flex-col items-center space-y-4 md:flex-row md:space-y-0 md:space-x-8 md:justify-center mb-5 lg:ml-24">
            <div className="relative w-32 h-32 rounded-full overflow-hidden border border-indigo-500 shadow-md">
              {user.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-100 text-green-600 text-4xl font-bold">
                  {(initUser?.name || "US").charAt(0).toUpperCase()}
                </div>
              )}

              {isProfileOwner && editing && (
                <>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="z-20 absolute bottom-0 flex justify-center bg-blue-600/30 text-white text-sm rounded-lg hover:bg-blue-700/30 hover:cursor-pointer transition w-full p-0"
                  >
                    <Camera className="w-8 h-8" />
                  </button>

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                  />
                </>
              )}
            </div>
            <div className="flex flex-col items-center md:items-start">
              <div className="flex gap-2">
                <h2 className="text-2xl font-semibold text-gray-800">
                  {initUser?.name}
                </h2>

                <h3 className="pt-2 text-md font-semibold text-gray-400">
                  @{initUser?.username}
                </h3>

                {initUser?.role && (
                  <span className="mt-2 inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-blue-100 text-blue-800">
                    {initUser?.role}
                  </span>
                )}
              </div>
              <p className="text-gray-500">{initUser?.email}</p>
              <p className="text-sm text-gray-500">
                <span className="font-semibold">Member Since:</span>{" "}
                {(initUser?.created_at
                  ? new Date(initUser.created_at)
                  : new Date()
                ).toLocaleDateString("en-IN")}{" "}
              </p>
            </div>
          </div>
        </div>

        <div className="flex border-b border-gray-200 bg-white">
          <TabButton
            isActive={activeTab === "details"}
            onClick={() => setActiveTab("details")}
            label="Personal Details"
          />

          {isProfileOwner && (
            <TabButton
              isActive={activeTab === "history"}
              onClick={() => setActiveTab("history")}
              label={`Booking History (${bookings.length})`}
            />
          )}
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === "details" && (
            <div className="flex flex-col gap-4">
              <label className="block">
                <span className="text-gray-700 font-medium">Full Name</span>
                <input
                  type="text"
                  name="name"
                  value={user.name}
                  disabled={!editing}
                  onChange={handleUserChange}
                  placeholder="Full Name"
                  className="mt-1 block w-full border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 disabled:bg-gray-100 disabled:text-gray-500"
                />
              </label>

              <label className="block">
                <span className="text-gray-700 font-medium">Username</span>
                <input
                  type="tel"
                  name="username"
                  value={user.username}
                  disabled={!editing}
                  onChange={handleUserChange}
                  placeholder="Username"
                  className="mt-1 block w-full border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 disabled:bg-gray-100 disabled:text-gray-500"
                />
              </label>

              <label className="block">
                <span className="text-gray-700 font-medium">Email Address</span>
                <input
                  type="email"
                  name="email"
                  value={user.email}
                  disabled={!editing}
                  onChange={handleUserChange}
                  placeholder="Email"
                  className="mt-1 block w-full border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 disabled:bg-gray-100 disabled:text-gray-500"
                />
              </label>

              <label className="block">
                <span className="text-gray-700 font-medium">Phone Number</span>
                <input
                  type="tel"
                  name="phone"
                  value={user.phone}
                  disabled={!editing}
                  onChange={handleUserChange}
                  placeholder="Phone Number (e.g., +1 555 123 4567)"
                  className="mt-1 block w-full border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 disabled:bg-gray-100 disabled:text-gray-500"
                />
              </label>

              {editing && (
                <>
                  <label className="block">
                    <span className="text-gray-700 font-medium">
                      New Password
                    </span>
                    <input
                      type="password"
                      value={password.new}
                      onChange={(e) =>
                        setPassword({ ...password, new: e.target.value })
                      }
                      placeholder="Enter new password (optional)"
                      minLength={8}
                      className="mt-1 block w-full border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                    />
                  </label>

                  <label className="block">
                    <span className="text-gray-700 font-medium">
                      Confirm Password
                    </span>
                    <input
                      type="password"
                      value={password.confirm}
                      onChange={(e) =>
                        setPassword({ ...password, confirm: e.target.value })
                      }
                      placeholder="Confirm password (must be at lest 8 characters)"
                      minLength={8}
                      className="mt-1 block w-full border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
                    />
                  </label>
                </>
              )}

              <div className="mt-6 flex gap-3">
                {editing ? (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={loading}
                      className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-200 disabled:bg-gray-400 cursor-pointer"
                    >
                      {loading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={() => {
                        setEditing(false);
                        setUser(initUser);
                        setPassword({ new: "", confirm: "" });
                      }}
                      className="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-lg hover:bg-gray-400 transition duration-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  isProfileOwner && (
                    <button
                      onClick={() => setEditing(true)}
                      className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-200 cursor-pointer"
                    >
                      Edit Profile
                    </button>
                  )
                )}
              </div>
              {!isProfileOwner && (
                <p className="text-sm text-gray-500 italic mt-4">
                  You are viewing a public profile.
                </p>
              )}
            </div>
          )}

          {activeTab === "history" && isProfileOwner && (
            <BookingHistory bookings={bookings} />
          )}
          {activeTab === "history" && !isProfileOwner && (
            <p className="text-gray-500 italic">Booking history is private.</p>
          )}
        </div>
      </div>
    </main>
  );
}

const TabButton = ({
  isActive,
  onClick,
  label,
}: {
  isActive: boolean;
  onClick: () => void;
  label: string;
}) => (
  <button
    onClick={onClick}
    className={`py-3 px-6 text-sm font-medium transition duration-150 cursor-pointer ${
      isActive
        ? "border-b-4 border-blue-600 text-blue-600"
        : "border-b-4 border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
    }`}
  >
    {label}
  </button>
);

const BookingHistory = ({ bookings }: { bookings: Booking[] }) => (
  <div className="space-y-4">
    {bookings.length === 0 ? (
      <p className="text-gray-500 italic">No bookings found in your history.</p>
    ) : (
      <div className="grid gap-4">
        {bookings.map((b) => (
          <Link
            href="/bookings"
            key={b.id}
            className="p-4 border border-gray-200 rounded-xl shadow-sm transition duration-300 hover:shadow-lg"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-lg text-gray-800">
                {b.room!.name} (Room {b.room!.room_number})
              </h3>
              <span
                className={`px-3 py-1 text-sm font-medium rounded-full text-white ${
                  b.status === "completed"
                    ? "bg-green-500"
                    : b.status === "pending"
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
              >
                {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              Check-in: {new Date(b.check_in).toLocaleDateString("en-IN")}
            </p>
            <p className="text-sm text-gray-600 mb-1">
              Check-out: {new Date(b.check_out).toLocaleDateString("en-IN")}
            </p>
            <p className="text-sm font-bold text-blue-700 mt-2">
              Total: ${b.total_price || 0}
            </p>
          </Link>
        ))}
      </div>
    )}
  </div>
);
