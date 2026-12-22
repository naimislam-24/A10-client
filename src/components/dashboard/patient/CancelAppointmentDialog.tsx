"use client";

import { CalendarX2, Loader2, XCircle } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  formatAppointmentDate,
  formatTimeRange,
} from "@/lib/patient-format";
import type { PatientAppointment } from "@/types/patient";

interface CancelAppointmentDialogProps {
  /** The pending appointment awaiting confirmation; `null` keeps the dialog closed. */
  appointment: PatientAppointment | null;
  isCancelling: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CancelAppointmentDialog({
  appointment,
  isCancelling,
  onOpenChange,
  onConfirm,
}: CancelAppointmentDialogProps) {
  return (
    <AlertDialog
      open={Boolean(appointment)}
      onOpenChange={(open) => {
        // Keep the dialog open while the cancellation request is in flight.
        if (!open && isCancelling) return;
        onOpenChange(open);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <CalendarX2 className="size-5" />
          </AlertDialogMedia>
          <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
          <AlertDialogDescription>
            {appointment ? (
              <>
                You are about to cancel your{" "}
                <span className="font-medium text-foreground">
                  {appointment.mode}
                </span>{" "}
                appointment with{" "}
                <span className="font-medium text-foreground">
                  {appointment.doctorName}
                </span>{" "}
                on {formatAppointmentDate(appointment.date)} (
                {formatTimeRange(appointment.startTime, appointment.endTime)}).
                This action cannot be undone.
              </>
            ) : (
              "This action cannot be undone."
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isCancelling}>
            Keep appointment
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isCancelling}
            aria-busy={isCancelling}
          >
            {isCancelling ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <XCircle className="size-4" />
            )}
            {isCancelling ? "Cancelling…" : "Yes, cancel appointment"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default CancelAppointmentDialog;
