import "server-only";

interface HeaderReader {
  get(name: string): string | null;
}

const firstHeaderValue = (value: string | null): string =>
  String(value || "")
    .split(",")[0]
    .trim();

/**
 * Resolves the public origin of the Next.js app from the incoming request.
 *
 * Used for Stripe's `success_url` / `cancel_url` (so the patient returns to
 * the real domain instead of an internal container address) and for the
 * server-side `/api/auth/token` call that exchanges the Better Auth cookie
 * for the CareSync API JWT.
 */
export function resolveAppOrigin(
  headerList: HeaderReader,
  fallbackUrl?: string,
): string {
  const originHeader = firstHeaderValue(headerList.get("origin"));

  if (originHeader && originHeader !== "null") {
    try {
      return new URL(originHeader).origin;
    } catch {
      // Ignore malformed Origin headers and fall through to Host.
    }
  }

  const host =
    firstHeaderValue(headerList.get("x-forwarded-host")) ||
    firstHeaderValue(headerList.get("host"));
  const forwardedProto = firstHeaderValue(headerList.get("x-forwarded-proto"));

  if (host) {
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(?::|$)/i.test(host);
    const proto = forwardedProto || (isLocal ? "http" : "https");

    return `${proto}://${host}`;
  }

  if (fallbackUrl) {
    try {
      return new URL(fallbackUrl).origin;
    } catch {
      // Fall through to the local default.
    }
  }

  return "http://localhost:3000";
}
