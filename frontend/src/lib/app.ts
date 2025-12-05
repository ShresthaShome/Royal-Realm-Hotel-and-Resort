import axios from "axios";
import Cookies from "js-cookie";
import { type Dispatch, type SetStateAction } from "react";

const token = Cookies.get("authToken");

export const getUser = async (setUsername: any) => {
  try {
    if (token) {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Cookies.set("username", res.data.username || null);
      setUsername(res.data.username || null);
    } else {
      Cookies.remove("username");
    }
  } catch (error) {
    console.error("Error:", error);
  }
};
