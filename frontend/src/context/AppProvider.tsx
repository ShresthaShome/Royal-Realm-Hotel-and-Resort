"use client";

import Loader from "@/app/loading";
import axios from "axios";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { type User } from "@/types/app";

interface AppProviderType {
  isLoading: boolean;
  authToken: string | null;
  user: any | null;

  login: (emailOrUserOrPhone: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string,
    password_confirmation: string
  ) => Promise<void>;
  logout: () => void;
}

const AppContext = createContext<AppProviderType | undefined>(undefined);
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export function AppProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get("authToken") || null;
    setAuthToken(token);
    setMounted(true);
  }, []);

  const fetchAndSetUser = async (token: string | null) => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
    } catch {
      setUser(null);
      setAuthToken(null);
      Cookies.remove("authToken");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAndSetUser(authToken);
  }, [authToken]);

  const login: AppProviderType["login"] = async (
    emailOrUserOrPhone,
    password
  ) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        login: emailOrUserOrPhone,
        password,
      });

      if (response.data.status) {
        const { token } = response.data;
        Cookies.set("authToken", token, { expires: 7 });
        setAuthToken(token);
        toast.success("Login successful!");
      } else {
        toast.error(response.data.message || "Login failed!");
      }
    } catch {
      toast.error("Login error");
    }
  };

  const register: AppProviderType["register"] = async (
    name,
    email,
    phone,
    password,
    password_confirmation
  ) => {
    try {
      const response = await axios.post(`${API_URL}/register`, {
        name,
        username: email.split("@")[0],
        phone,
        email,
        password,
        password_confirmation,
      });

      if (response.data.status) {
        const token = response.data.token;
        Cookies.set("authToken", token, { expires: 7 });
        setAuthToken(token);
        toast.success("Registration successful!");
        router.push("/");
      } else {
        toast.error(response.data.message || "Registration failed!");
      }
    } catch {
      toast.error("Registration error");
    }
  };

  const logout: AppProviderType["logout"] = () => {
    Cookies.remove("authToken");
    Cookies.remove("username");
    setAuthToken(null);
    toast.success("User logged out successfully!");
  };

  if (!mounted) return <Loader />;

  return (
    <AppContext.Provider
      value={{ isLoading, authToken, user, login, register, logout }}
    >
      <>
        {isLoading && <Loader />}
        {children}
      </>
    </AppContext.Provider>
  );
}

export const useAppHook = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("Context will be wrapped inside AppProvider");
  return context;
};
