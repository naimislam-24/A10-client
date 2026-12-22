import { CheckCircle2, Clock3, RotateCcw, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types/patient";

const statusConfig: Record<
  string,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  success: {
    label: "Success",
    className:
      "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    className:
      "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
    icon: Clock3,
  },
  failed: {
    label: "Failed",
    className:
      "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
    icon: XCircle,
  },
  refunded: {
    label: "Refunded",
    className:
      "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300",
    icon: RotateCcw,
  },
};

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const key = String(status || "").toLowerCase();
  const fallbackLabel = key
    ? key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ")
    : "Unknown";
  const config = statusConfig[key] ?? {
    label: fallbackLabel,
    className: "bg-muted text-muted-foreground ring-border",
    icon: Clock3,
  };
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        config.className,
        className,
      )}
    >
      <Icon className="size-3.5" />
      {config.label}
    </span>
  );
}

export default PaymentStatusBadge;
