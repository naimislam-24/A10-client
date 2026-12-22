"use client";

import {
  BadgeCheck,
  BadgeX,
  Ban,
  Check,
  Eye,
  Loader2,
  PlayCircle,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminDoctor } from "@/types/admin";
import type { DoctorActionHandlers } from "./use-doctor-actions";

interface DoctorRowActionsProps {
  doctor: AdminDoctor;
  actions: DoctorActionHandlers;
  onShowDetails: (doctor: AdminDoctor) => void;
  /** Hides approve/reject on pages that only manage existing doctors. */
  allowReview?: boolean;
  className?: string;
}

/**
 * Inline row controls for a doctor: open the application details, review a
 * pending application, toggle the verified badge, suspend or reactivate the
 * account. Every destructive action opens a confirmation dialog.
 */
export function DoctorRowActions({
  doctor,
  actions,
  onShowDetails,
  allowReview = true,
  className,
}: DoctorRowActionsProps) {
  const isBusy = actions.busyId === doctor.id;
  const pending = doctor.verificationStatus === "pending";
  const suspended = doctor.accountStatus === "suspended";

  const iconButton = (
    label: string,
    onClick: () => void,
    Icon: typeof Eye,
    tone?: "success" | "danger",
  ) => (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={`${label} — ${doctor.name}`}
      title={label}
      disabled={isBusy}
      onClick={onClick}
      className={cn(
        tone === "success" &&
          "border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-700 dark:text-emerald-400",
        tone === "danger" &&
          "border-destructive/30 text-destructive hover:bg-destructive/10",
      )}
    >
      <Icon className="size-3.5" />
    </Button>
  );

  return (
    <div className={cn("flex items-center justify-end gap-1", className)}>
      {isBusy && (
        <Loader2 className="size-3.5 animate-spin text-muted-foreground" aria-hidden />
      )}
      {iconButton("View application details", () => onShowDetails(doctor), Eye)}
      {allowReview && pending && (
        <>
          {iconButton(
            "Approve application",
            () => actions.requestApprove(doctor),
            Check,
            "success",
          )}
          {iconButton(
            "Reject application",
            () => actions.requestReject(doctor),
            X,
            "danger",
          )}
        </>
      )}
      {allowReview && !pending && doctor.verificationStatus === "approved" && (
        <>
          {doctor.verifiedSpecialist
            ? iconButton(
                "Disable verified specialist badge",
                () => actions.requestToggleBadge(doctor),
                BadgeX,
              )
            : iconButton(
                "Enable verified specialist badge",
                () => actions.requestToggleBadge(doctor),
                BadgeCheck,
                "success",
              )}
          {suspended
            ? iconButton(
                "Reactivate doctor",
                () => actions.requestReactivate(doctor),
                PlayCircle,
                "success",
              )
            : iconButton(
                "Suspend doctor",
                () => actions.requestSuspend(doctor),
                Ban,
                "danger",
              )}
        </>
      )}
      {allowReview &&
        !pending &&
        doctor.verificationStatus === "rejected" &&
        (suspended
          ? iconButton(
              "Reactivate doctor",
              () => actions.requestReactivate(doctor),
              PlayCircle,
              "success",
            )
          : iconButton(
              "Suspend doctor",
              () => actions.requestSuspend(doctor),
              Ban,
              "danger",
            ))}
    </div>
  );
}

export default DoctorRowActions;
