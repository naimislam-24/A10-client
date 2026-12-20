import axios from "axios";

import type { ApiEnvelope } from "@/types/api";
import type { ISlot, ISlotForm, SlotListData } from "@/types/slot";

// `NEXT_PUBLIC_API_URL` points at the CareSync API origin (e.g. http://localhost:5000).
// A trailing slash and/or `/api` suffix are normalised so every request is built as
// `${API_URL}/api/slots/...` exactly once, whatever the env value looks like.
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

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

/**
 * Slot API used by the doctor workspace.
 *
 * Every request identifies the signed-in doctor by email — the API resolves the
 * doctor document (`role: "doctor"`) from it, so the email must always be sent:
 * in the body for POST/PATCH and as a query parameter for GET/DELETE.
 */
export const slotService = {
  /** Paginated, searchable list of the doctor's own slots. */
  getAll: async (
    page: number,
    search: string,
    email: string,
  ): Promise<ApiEnvelope<SlotListData>> => {
    const res = await axios.get<ApiEnvelope<SlotListData>>(
      `${API_URL}/api/slots/my-slots`,
      {
        ...(await getHeaders()),
        params: { page, limit: 10, search, email },
      },
    );

    return res.data;
  },

  /** Opens a new bookable slot on the doctor's schedule. */
  create: async (data: ISlotForm, email: string): Promise<ApiEnvelope<ISlot>> => {
    const res = await axios.post<ApiEnvelope<ISlot>>(
      `${API_URL}/api/slots`,
      { ...data, email },
      await getHeaders(),
    );

    return res.data;
  },

  /** Applies new date/time/fee/mode values to an open slot. */
  update: async (
    id: string,
    data: ISlotForm,
    email: string,
  ): Promise<ApiEnvelope<ISlot>> => {
    const res = await axios.patch<ApiEnvelope<ISlot>>(
      `${API_URL}/api/slots/${id}`,
      { ...data, email },
      await getHeaders(),
    );

    return res.data;
  },

  /** Removes a slot that has not been booked yet. */
  delete: async (id: string, email: string): Promise<ApiEnvelope<null>> => {
    const res = await axios.delete<ApiEnvelope<null>>(
      `${API_URL}/api/slots/${id}`,
      {
        ...(await getHeaders()),
        params: { email },
      },
    );

    return res.data;
  },
};
