import { format, isValid, parse } from "date-fns";

import type {
  AppointmentFilter,
  PatientAppointment,
  PatientAppointmentStats,
  PatientAppointmentStatus,
  PaymentStatus,
} from "@/types/patient";

/** Parses a `YYYY-MM-DD` day as a local calendar date (no UTC shift). */
export function parseDateOnly(value: string | null | undefined): Date | null {
  if (!value) return null;

  const raw = String(value).trim();
  const datePrefix = raw.match(/^\d{4}-\d{2}-\d{2}/);

  if (datePrefix) {
    const parsed = parse(datePrefix[0], "yyyy-MM-dd", new Date());
    return isValid(parsed) ? parsed : null;
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatAppointmentDate(
  value: string | null | undefined,
  fallback = "Date to be announced",
): string {
  const date = parseDateOnly(value);

  if (!date) return value ? String(value) : fallback;

  return format(date, "EEE, MMM d, yyyy");
}

export function formatAppointmentDateShort(
  value: string | null | undefined,
  fallback = "Date to be announced",
): string {
  const date = parseDateOnly(value);

  if (!date) return value ? String(value) : fallback;

  return format(date, "MMM d, yyyy");
}

/** Formats `HH:mm` (24-hour) as a friendly 12-hour time, e.g. `10:30 AM`. */
export function formatTime(value: string | null | undefined): string {
  if (!value) return "";

  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);

  if (!match) return raw;

  const minutes = match[2];
  const suffix = match[3]?.toUpperCase();
  let hours = Number(match[1]);

  if (Number(minutes) > 59) return raw;

  if (suffix) {
    if (hours < 1 || hours > 12) return raw;
    hours = (hours % 12) + (suffix === "PM" ? 12 : 0);
  } else if (hours > 23) {
    return raw;
  }

  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${minutes} ${period}`;
}

export function formatTimeRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  const startLabel = formatTime(start);
  const endLabel = formatTime(end);

  if (startLabel && endLabel) return `${startLabel} – ${endLabel}`;

  return startLabel || endLabel || "Time to be announced";
}

export function formatCurrency(amount: number, currency = "BDT"): string {
  const value = Number.isFinite(amount) ? amount : 0;
  const code = String(currency || "BDT").toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      currencyDisplay: "code",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${code} ${value.toFixed(2)}`;
  }
}

export function formatPaymentDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return format(date, "MMM d, yyyy · h:mm a");
}

export function getInitials(name: string | null | undefined): string {
  const cleaned = String(name || "")
    .replace(/^Dr\.?\s+/i, "")
    .trim();

  if (!cleaned) return "DR";

  return (
    cleaned
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DR"
  );
}

export function isUpcomingAppointment(
  status: PatientAppointmentStatus | string,
): boolean {
  return status === "pending" || status === "confirmed";
}

/** "Upcoming" groups pending + confirmed visits, matching the API stats. */
export function filterAppointmentsByStatus(
  appointments: PatientAppointment[],
  filter: AppointmentFilter,
): PatientAppointment[] {
  if (filter === "all") return appointments;

  if (filter === "upcoming") {
    return appointments.filter((appointment) =>
      isUpcomingAppointment(appointment.status),
    );
  }

  return appointments.filter((appointment) => appointment.status === filter);
}

export function computeAppointmentStats(
  appointments: PatientAppointment[],
): PatientAppointmentStats {
  const stats: PatientAppointmentStats = {
    total: appointments.length,
    upcoming: 0,
    completed: 0,
    cancelled: 0,
    pending: 0,
    confirmed: 0,
  };

  for (const appointment of appointments) {
    if (appointment.status === "pending") {
      stats.pending += 1;
      stats.upcoming += 1;
    } else if (appointment.status === "confirmed") {
      stats.confirmed += 1;
      stats.upcoming += 1;
    } else if (appointment.status === "completed") {
      stats.completed += 1;
    } else if (appointment.status === "cancelled") {
      stats.cancelled += 1;
    }
  }

  return stats;
}

export function isSuccessfulPayment(status: PaymentStatus | null | undefined) {
  return String(status || "").toLowerCase() === "success";
}

export type AppointmentPaymentDisplay = "Paid" | "Unpaid" | "Refunded";

/**
 * Maps the appointment API's payment value (`success` | `pending` | `failed` |
 * `refunded` | `null`, or already-formatted labels) to the label shown on the
 * appointment card. Anything that is not a confirmed payment is `Unpaid`, so a
 * legacy record with no payment status still offers payment.
 */
export function getAppointmentPaymentStatus(
  value: string | null | undefined,
): AppointmentPaymentDisplay {
  const raw = String(value ?? "").trim().toLowerCase();

  if (
    ["paid", "success", "successful", "completed", "complete", "captured"].includes(
      raw,
    )
  ) {
    return "Paid";
  }

  if (raw === "refunded" || raw === "refund") return "Refunded";

  return "Unpaid";
}

export function isAppointmentPaid(value: string | null | undefined): boolean {
  return getAppointmentPaymentStatus(value) === "Paid";
}

export function buildReceiptFilename(transactionId: string): string {
  const safeId = String(transactionId).replace(/[^a-zA-Z0-9_-]/g, "_");

  return `CareSync-Receipt-${safeId}.pdf`;
}
