/**
 * Formats a BDT amount as `৳1,500` from either a number or the numeric string
 * used by doctor profiles (`consultationFee`).
 */
export function formatTaka(
  value: number | string | null | undefined,
  fallback = "Fee not listed",
): string {
  if (value === null || value === undefined || value === "") return fallback;

  const amount =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/,/g, "").trim());

  if (!Number.isFinite(amount)) return fallback;

  return `৳${amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** `MMM d, yyyy` for timestamps such as booking `createdAt`. */
export function formatBookingTimestamp(
  value: string | null | undefined,
  fallback = "—",
): string {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Date + time for dashboard audit fields (`Dec 24, 2026, 10:30 AM`). */
export function formatBookingDateTime(
  value: string | null | undefined,
  fallback = "—",
): string {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
