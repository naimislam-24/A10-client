/** Short `YYYY-MM-DD` display date (`Dec 19, 2026`), or a fallback. */
export function formatDate(value?: string | null, fallback = "—"): string {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

/** Local date + time (`Dec 19, 2026, 3:04 PM`), or a fallback. */
export function formatDateTime(value?: string | null, fallback = "—"): string {
  if (!value) return fallback;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return fallback;

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** `HH:mm` slot time rendered on the 12-hour clock. */
export function formatTime(value?: string | null, fallback = "—"): string {
  if (!value) return fallback;

  const [hoursRaw, minutesRaw] = String(value).split(":");
  const hours = Number(hoursRaw);

  if (!Number.isFinite(hours)) return fallback;

  const suffix = hours >= 12 ? "PM" : "AM";
  const normalized = hours % 12 || 12;

  return `${normalized}:${(minutesRaw ?? "00").padStart(2, "0")} ${suffix}`;
}

/** Money with its currency (`BDT 1,500.00`); empty currencies stay plain. */
export function formatCurrency(
  amount?: number | null,
  currency?: string | null,
): string {
  const value = Number(amount ?? 0);
  const code = String(currency || "").toUpperCase();
  const formatted = Number.isFinite(value)
    ? value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "0.00";

  return code ? `${code} ${formatted}` : formatted;
}

/** Avatar initials (`Dr. Ayesha Rahman` → `AR`). */
export function initials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
