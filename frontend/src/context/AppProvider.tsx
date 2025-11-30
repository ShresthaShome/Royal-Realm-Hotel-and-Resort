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
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authToken, setAuthToken] = useState<string | null>(
    Cookies.get("authToken") || null
  );
  const [user, setUser] = useState<any | null>(null);
  const router = useRouter();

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
        const { token, username } = response.data;
        Cookies.set("authToken", token, { expires: 7 });
        Cookies.set("username", username, { expires: 7 });
        setAuthToken(token);
        toast.success("Login successful!");
      } else {
        toast.error(response.data.message || "Login failed!");
      }
    } catch {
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
        Cookies.set("username", email.split("@")[0], { expires: 7 });
        setAuthToken(token);
        toast.success("Registration successful!");
        router.push("/");
      } else {
        toast.error(response.data.message || "Registration failed!");
      }
    } catch {
      toast.error("Registration error");
    } finally {
      setIsLoading(false);
    }
  };

  const logout: AppProviderType["logout"] = () => {
    Cookies.remove("authToken");
    setAuthToken(null);
    toast.success("User logged out successfully!");
    router.push("/");
  };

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

export const appHook = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("Context will be wrapped inside AppProvider");
  return context;
};
