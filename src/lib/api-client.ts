// `NEXT_PUBLIC_API_URL` points at the CareSync API origin (e.g. http://localhost:5000).
// A trailing slash and/or `/api` suffix are normalised so every request is built as
// `${API_URL}/api/...` exactly once, whatever the env value looks like.
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

// Better Auth endpoint (src/lib/auth.ts registers the `jwt()` plugin).
const AUTH_TOKEN_URL = "/api/auth/token";

const TOKEN_EXPIRY_FALLBACK_MS = 5 * 60 * 1000;
const TOKEN_REFRESH_MARGIN_MS = 30 * 1000;

interface TokenClaims {
  exp?: number;
  email?: string;
}

let cachedToken: {
  token: string;
  expiresAt: number;
  email: string | null;
} | null = null;

const normalizeEmail = (email?: string | null) =>
  (email ?? "").trim().toLowerCase();

const readTokenClaims = (token: string): TokenClaims => {
  try {
    const [, payload] = token.split(".");
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);

    return JSON.parse(atob(padded)) as TokenClaims;
  } catch {
    // Malformed token: treat it as having no readable claims.
    return {};
  }
};

/** Reads the `exp` claim so we only refetch the JWT when it is about to expire. */
const readTokenExpiry = (token: string): number => {
  const { exp } = readTokenClaims(token);

  if (exp) return exp * 1000;

  return Date.now() + TOKEN_EXPIRY_FALLBACK_MS;
};

/**
 * Fetches (and caches) the JWT for the signed-in Better Auth session. The
 * cache is tied to the signed-in email so a token issued for a previous
 * session is never reused after another account signs in.
 */
const fetchJwt = async (email?: string): Promise<string | null> => {
  if (typeof window === "undefined") return null;

  const expectedEmail = normalizeEmail(email);

  if (
    cachedToken &&
    cachedToken.expiresAt - TOKEN_REFRESH_MARGIN_MS > Date.now() &&
    (!expectedEmail || cachedToken.email === expectedEmail)
  ) {
    return cachedToken.token;
  }

  try {
    const res = await fetch(AUTH_TOKEN_URL, { credentials: "include" });
    if (!res.ok) return null;

    const data = (await res.json()) as { token?: string };
    if (!data.token) return null;

    cachedToken = {
      token: data.token,
      expiresAt: readTokenExpiry(data.token),
      email: normalizeEmail(readTokenClaims(data.token).email) || null,
    };

    return cachedToken.token;
  } catch {
    return null;
  }
};

export interface AuthRequestConfig {
  headers: Record<string, string>;
  withCredentials: boolean;
}

const getHeaders = async (email?: string): Promise<AuthRequestConfig> => {
  const token =
    (await fetchJwt(email)) ??
    (typeof window !== "undefined" ? localStorage.getItem("accessToken") : null);

  return {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    withCredentials: true,
  };
};

const isUnauthorizedError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { response?: { status?: number } }).response?.status === 401;

/**
 * Runs an API request with the session JWT attached. If the API rejects an
 * expired token with 401, the cached token is dropped and the request is
 * retried once with a freshly fetched JWT.
 */
export const withAuth = async <T>(
  email: string | undefined,
  request: (config: AuthRequestConfig) => Promise<{ data: T }>,
): Promise<T> => {
  try {
    return (await request(await getHeaders(email))).data;
  } catch (error) {
    if (!isUnauthorizedError(error)) throw error;

    cachedToken = null;

    return (await request(await getHeaders(email))).data;
  }
};
