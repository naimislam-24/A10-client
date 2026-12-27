import { cn } from "@/lib/utils";
import type {
  AppointmentStatus,
  PaymentStatus,
} from "@/lib/dashboard-data";

const statusStyles: Record<AppointmentStatus, string> = {
  confirmed:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  pending:
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  completed:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  cancelled:
    "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
};

const statusLabels: Record<AppointmentStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function AppointmentStatusBadge({
  status,
  className,
}: {
  status: AppointmentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        statusStyles[status],
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </span>
  );
}

const paymentStyles: Record<PaymentStatus, string> = {
  paid: "text-emerald-700 dark:text-emerald-400",
  unpaid: "text-amber-700 dark:text-amber-400",
  refunded: "text-muted-foreground",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "text-xs font-medium capitalize",
        paymentStyles[status]
      )}
    >
      {status}
    </span>
  );
}
