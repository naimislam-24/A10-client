import axios from "axios";
import { ISlotForm } from "@/types/slot";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Better Auth endpoint (src/lib/auth.ts registers the `jwt()` plugin).
const AUTH_TOKEN_URL = "/api/auth/token";

const TOKEN_EXPIRY_FALLBACK_MS = 5 * 60 * 1000;
const TOKEN_REFRESH_MARGIN_MS = 30 * 1000;

let cachedToken: { token: string; expiresAt: number } | null = null;

/** Reads the `exp` claim so we only refetch the JWT when it is about to expire. */
const readTokenExpiry = (token: string): number => {
  try {
    const [, payload] = token.split(".");
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const { exp } = JSON.parse(atob(padded)) as { exp?: number };

    if (exp) return exp * 1000;
  } catch {
    // Malformed token: fall back to a short-lived cache.
  }

  return Date.now() + TOKEN_EXPIRY_FALLBACK_MS;
};

/** Fetches (and caches) the JWT for the signed-in Better Auth session. */
const fetchJwt = async (): Promise<string | null> => {
  if (typeof window === "undefined") return null;

  if (cachedToken && cachedToken.expiresAt - TOKEN_REFRESH_MARGIN_MS > Date.now()) {
    return cachedToken.token;
  }

  try {
    const res = await fetch(AUTH_TOKEN_URL, { credentials: "include" });
    if (!res.ok) return null;

    const data = (await res.json()) as { token?: string };
    if (!data.token) return null;

    cachedToken = { token: data.token, expiresAt: readTokenExpiry(data.token) };

    return cachedToken.token;
  } catch {
    return null;
  }
};

const getHeaders = async () => {
  const token =
    (await fetchJwt()) ??
    (typeof window !== "undefined" ? localStorage.getItem("accessToken") : null);

  return {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  };
};

export const slotService = {
  getAll: async (page: number, search: string) => {
    const res = await axios.get(`${API_URL}/api/slots/my-slots`, {
      ...(await getHeaders()),
      params: { page, limit: 10, search },
    });

    return res.data;
  },

  create: async (data: ISlotForm, email: string) => {
    const res = await axios.post(
      `${API_URL}/api/slots`,
      { ...data, email },
      await getHeaders(),
    );

    return res.data;
  },

  update: async (id: string, data: ISlotForm) => {
    const res = await axios.patch(
      `${API_URL}/api/slots/${id}`,
      data,
      await getHeaders(),
    );

    return res.data;
  },

  delete: async (id: string) => {
    const res = await axios.delete(
      `${API_URL}/api/slots/${id}`,
      await getHeaders(),
    );

    return res.data;
  },
};
