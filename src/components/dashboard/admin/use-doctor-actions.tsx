"use client";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api-error";
import { adminService } from "@/services/admin.service";
import type { AdminDoctor } from "@/types/admin";
import { useAdminSession } from "./AdminDashboardProvider";
import { ConfirmDialog } from "./ConfirmDialog";
import { ReasonDialog } from "./ReasonDialog";

export interface DoctorActionHandlers {
  requestApprove: (doctor: AdminDoctor) => void;
  requestReject: (doctor: AdminDoctor) => void;
  requestToggleBadge: (doctor: AdminDoctor) => void;
  requestSuspend: (doctor: AdminDoctor) => void;
  requestReactivate: (doctor: AdminDoctor) => void;
  /** Shared confirmation / reason dialogs — mount exactly once per page. */
  dialogs: ReactNode;
  /** Id of the doctor with an in-flight mutation, to disable row controls. */
  busyId: string | null;
}

type CloseDialog = () => void;

/**
 * Doctor mutations shared by the Doctor Management and Doctor Verification
 * pages: approval, rejection (reason required), verified-specialist badge
 * toggle, suspension (reason required) and reactivation. Every success
 * reloads the caller's data so the listing, counts and overview stay in sync.
 */
export function useDoctorActions(onChanged: () => void): DoctorActionHandlers {
  const admin = useAdminSession();

  const [busyId, setBusyId] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<AdminDoctor | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminDoctor | null>(null);
  const [badgeTarget, setBadgeTarget] = useState<AdminDoctor | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<AdminDoctor | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<AdminDoctor | null>(
    null,
  );
  const [dialogError, setDialogError] = useState<string | null>(null);

  const run = async (
    doctor: AdminDoctor,
    request: () => Promise<unknown>,
    success: { title: string; description: string },
    close: CloseDialog,
  ) => {
    setBusyId(doctor.id);
    setDialogError(null);

    try {
      await request();

      close();
      toast.success(success.title, { description: success.description });
      onChanged();
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Something went wrong. Please try again.",
      );

      setDialogError(message);
      toast.error(success.title, { description: message });

      // The record changed elsewhere (already approved, already suspended…):
      // refresh so the UI does not keep offering the stale action.
      const status = (error as { response?: { status?: number } })?.response
        ?.status;

      if (status === 404 || status === 409) {
        close();
        onChanged();
      }
    } finally {
      setBusyId(null);
    }
  };

  const openDialog = <T,>(setter: (value: T | null) => void, value: T) => {
    setDialogError(null);
    setter(value);
  };

  const requestApprove = (doctor: AdminDoctor) =>
    openDialog(setApproveTarget, doctor);
  const requestReject = (doctor: AdminDoctor) =>
    openDialog(setRejectTarget, doctor);
  const requestToggleBadge = (doctor: AdminDoctor) =>
    openDialog(setBadgeTarget, doctor);
  const requestSuspend = (doctor: AdminDoctor) =>
    openDialog(setSuspendTarget, doctor);
  const requestReactivate = (doctor: AdminDoctor) =>
    openDialog(setReactivateTarget, doctor);

  const dialogs = (
    <>
      <ConfirmDialog
        open={approveTarget !== null}
        onOpenChange={(open) => !open && setApproveTarget(null)}
        title="Approve this application?"
        description={
          approveTarget
            ? `${approveTarget.name} will be marked as a verified doctor and will start displaying the verified specialist badge.`
            : ""
        }
        confirmLabel="Approve application"
        isBusy={busyId === approveTarget?.id}
        onConfirm={() => {
          if (!approveTarget) return;

          void run(
            approveTarget,
            () => adminService.approveDoctor(approveTarget.id, admin.email),
            {
              title: "Application approved",
              description: `${approveTarget.name} is now a verified doctor.`,
            },
            () => setApproveTarget(null),
          );
        }}
      />

      <ReasonDialog
        open={rejectTarget !== null}
        onOpenChange={(open) => !open && setRejectTarget(null)}
        title="Reject this application?"
        description={
          rejectTarget
            ? `Tell ${rejectTarget.name} why the application is rejected. The reason is stored with the review.`
            : ""
        }
        label="Rejection reason"
        placeholder="e.g. License number could not be verified with the medical council."
        confirmLabel="Reject application"
        destructive
        isBusy={busyId === rejectTarget?.id}
        error={dialogError}
        onConfirm={(reason) => {
          if (!rejectTarget) return;

          void run(
            rejectTarget,
            () =>
              adminService.rejectDoctor(rejectTarget.id, reason, admin.email),
            {
              title: "Application rejected",
              description: `${rejectTarget.name} has been rejected.`,
            },
            () => setRejectTarget(null),
          );
        }}
      />

      <ConfirmDialog
        open={badgeTarget !== null}
        onOpenChange={(open) => !open && setBadgeTarget(null)}
        title={
          badgeTarget?.verifiedSpecialist
            ? "Disable the verified badge?"
            : "Enable the verified badge?"
        }
        description={
          badgeTarget
            ? badgeTarget.verifiedSpecialist
              ? `${badgeTarget.name} will stop displaying the verified specialist badge in public listings.`
              : `${badgeTarget.name} will start displaying the verified specialist badge in public listings. Only approved doctors can be badged.`
            : ""
        }
        confirmLabel={
          badgeTarget?.verifiedSpecialist ? "Disable badge" : "Enable badge"
        }
        destructive={badgeTarget?.verifiedSpecialist ?? false}
        isBusy={busyId === badgeTarget?.id}
        onConfirm={() => {
          if (!badgeTarget) return;

          void run(
            badgeTarget,
            () =>
              adminService.setDoctorVerification(
                badgeTarget.id,
                !badgeTarget.verifiedSpecialist,
                admin.email,
              ),
            {
              title: "Badge updated",
              description: badgeTarget.verifiedSpecialist
                ? "The verified specialist badge was disabled."
                : "The verified specialist badge was enabled.",
            },
            () => setBadgeTarget(null),
          );
        }}
      />

      <ReasonDialog
        open={suspendTarget !== null}
        onOpenChange={(open) => !open && setSuspendTarget(null)}
        title="Suspend this doctor?"
        description={
          suspendTarget
            ? `${suspendTarget.name} will stop appearing as available for new appointments. Existing appointment records are preserved.`
            : ""
        }
        label="Suspension reason"
        placeholder="e.g. Repeated no-shows reported by patients."
        confirmLabel="Suspend doctor"
        destructive
        isBusy={busyId === suspendTarget?.id}
        error={dialogError}
        onConfirm={(reason) => {
          if (!suspendTarget) return;

          void run(
            suspendTarget,
            () =>
              adminService.setDoctorStatus(
                suspendTarget.id,
                "suspended",
                reason,
                admin.email,
              ),
            {
              title: "Doctor suspended",
              description: `${suspendTarget.name} can no longer be booked for new appointments.`,
            },
            () => setSuspendTarget(null),
          );
        }}
      />

      <ConfirmDialog
        open={reactivateTarget !== null}
        onOpenChange={(open) => !open && setReactivateTarget(null)}
        title="Reactivate this doctor?"
        description={
          reactivateTarget
            ? `${reactivateTarget.name} will appear as available for new appointments again.`
            : ""
        }
        confirmLabel="Reactivate doctor"
        isBusy={busyId === reactivateTarget?.id}
        onConfirm={() => {
          if (!reactivateTarget) return;

          void run(
            reactivateTarget,
            () =>
              adminService.setDoctorStatus(
                reactivateTarget.id,
                "active",
                "",
                admin.email,
              ),
            {
              title: "Doctor reactivated",
              description: `${reactivateTarget.name} is available for new appointments again.`,
            },
            () => setReactivateTarget(null),
          );
        }}
      />
    </>
  );

  return {
    requestApprove,
    requestReject,
    requestToggleBadge,
    requestSuspend,
    requestReactivate,
    dialogs,
    busyId,
  };
}
