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

interface AppProviderType {
  isLoading: boolean;

  authToken: string | null;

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
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authToken, setAuthToken] = useState<string | null>(
    Cookies.get("authToken") || null
  );
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get("authToken") || null;

    if (!authToken) setAuthToken(token);

    setIsLoading(false);
  }, [router]);

  const login: AppProviderType["login"] = async (
    emailOrUserOrPhone,
    password
  ) => {
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/login`, {
        login: emailOrUserOrPhone,
        password,
      });

      if (response.data.status) {
        Cookies.set("authToken", response.data.token, { expires: 7 });
        setAuthToken(response.data.token);
        toast.success("Login successful!");
        router.push("/");
      } else {
        toast.error(response.data.message || "Login failed!");
      }
    } catch (error) {
      toast.error("Login error");
    } finally {
      setIsLoading(false);
    }
  };

  const register: AppProviderType["register"] = async (
    name,
    email,
    phone,
    password,
    password_confirmation
  ) => {
    setIsLoading(true);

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
        toast.success("Registration successful!");

        Cookies.set("authToken", response.data.token, { expires: 7 });
        setAuthToken(response.data.token);
        router.push("/");
      } else {
        toast.error(response.data.message || "Registration failed!");
      }
    } catch (error) {
      toast.error("Registration error");
    } finally {
      setIsLoading(false);
    }
  };

  const logout: AppProviderType["logout"] = () => {
    Cookies.remove("authToken");
    setAuthToken(null);
    setIsLoading(false);
    toast.success("User logged out successfully!");
    router.push("/");
  };

  return (
    <AppContext.Provider
      value={{ login, register, isLoading, authToken, logout }}
    >
      {isLoading ? <Loader /> : children}
    </AppContext.Provider>
  );
}

export const appHook = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("Context will be wrapped inside AppProvider");
  }

  return context;
};
