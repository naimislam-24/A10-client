import { cn } from "@/lib/utils";

const BOOKING_STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  confirmed:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  completed:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  cancelled: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  paid: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  success:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  unpaid: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  pending:
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  failed: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
  expired:
    "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300",
  cancelled:
    "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
  refunded: "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300",
};

function labelFor(status: string) {
  const trimmed = String(status || "").trim();

  if (!trimmed) return "Unknown";

  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

/** Booking lifecycle chip: Pending / Confirmed / Completed / Cancelled. */
export function BookingStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = String(status || "").trim().toLowerCase();
  const style =
    BOOKING_STATUS_STYLES[key] ??
    "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        style,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {labelFor(status)}
    </span>
  );
}

/** Payment state chip: Unpaid / Paid / Pending / Failed / Refunded. */
export function BookingPaymentBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = String(status || "").trim().toLowerCase();
  const style =
    PAYMENT_STATUS_STYLES[key] ??
    "bg-muted text-muted-foreground ring-border";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        style,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {labelFor(status)}
    </span>
  );
}
