import { BadgeCheck, Clock3, ShieldX, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  AccountStatus,
  AdminRole,
  VerificationStatus,
} from "@/types/admin";

const verificationStyles: Record<VerificationStatus, string> = {
  approved:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  pending:
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  rejected: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
};

const verificationLabels: Record<VerificationStatus, string> = {
  approved: "Verified",
  pending: "Pending review",
  rejected: "Rejected",
};

export function VerificationBadge({
  status,
  className,
}: {
  status: VerificationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        verificationStyles[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {verificationLabels[status]}
    </span>
  );
}

const accountStyles: Record<AccountStatus, string> = {
  active: "text-emerald-700 dark:text-emerald-400",
  suspended: "text-rose-700 dark:text-rose-400",
};

export function AccountStatusBadge({
  status,
  className,
}: {
  status: AccountStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        status === "active"
          ? "bg-emerald-500/10 ring-emerald-500/20"
          : "bg-rose-500/10 ring-rose-500/20",
        accountStyles[status],
        className,
      )}
    >
      {status === "active" ? (
        <BadgeCheck className="size-3" />
      ) : (
        <ShieldX className="size-3" />
      )}
      {status === "active" ? "Active" : "Suspended"}
    </span>
  );
}

const roleStyles: Record<AdminRole, string> = {
  admin: "bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-400",
  doctor: "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-400",
  patient: "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-400",
};

const roleLabels: Record<AdminRole, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  patient: "Patient",
};

export function RoleBadge({ role, className }: { role: AdminRole; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        roleStyles[role],
        className,
      )}
    >
      {role === "admin" ? (
        <ShieldX className="size-3" />
      ) : role === "doctor" ? (
        <BadgeCheck className="size-3" />
      ) : (
        <UserRound className="size-3" />
      )}
      {roleLabels[role]}
    </span>
  );
}

/** Compact verified-specialist indicator used in tables. */
export function VerifiedSpecialistBadge({ enabled }: { enabled: boolean }) {
  return (
    <Badge
      variant={enabled ? "default" : "outline"}
      className={cn(
        !enabled && "text-muted-foreground",
      )}
    >
      {enabled ? <BadgeCheck className="size-3" /> : <Clock3 className="size-3" />}
      {enabled ? "Verified specialist" : "No badge"}
    </Badge>
  );
}
