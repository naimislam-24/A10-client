"use client";

import {
  Ban,
  Building2,
  CalendarDays,
  Clock,
  Loader2,
  Video,
  Wallet,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookingPaymentBadge } from "@/components/dashboard/shared/BookingStatusBadge";
import { AppointmentStatusBadge } from "@/components/dashboard/shared/StatusBadges";
import { PayNowButton } from "@/components/payment/PayNowButton";
import { AppointmentReview } from "@/components/dashboard/patient/AppointmentReview";
import {
  formatAppointmentDate,
  formatAppointmentDateShort,
  formatCurrency,
  formatTimeRange,
  getAppointmentPaymentStatus,
  getInitials,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import type { PatientAppointment } from "@/types/patient";

export function ConsultationModeBadge({
  mode,
  className,
}: {
  mode: string;
  className?: string;
}) {
  const isOnline = String(mode).toLowerCase() === "online";
  const Icon = isOnline ? Video : Building2;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        isOnline
          ? "bg-primary/10 text-primary ring-primary/20"
          : "bg-muted text-foreground/80 ring-border",
        className,
      )}
    >
      <Icon className="size-3.5" />
      {mode || "In-Person"}
    </span>
  );
}

interface PatientAppointmentCardProps {
  appointment: PatientAppointment;
  /** Supplied by My Appointments; the Cancel button renders only for pending visits. */
  onCancel?: (appointment: PatientAppointment) => void;
  isCancelling?: boolean;
  cancelDisabled?: boolean;
  /** Disables Pay Now while another action on the list is in progress. */
  payDisabled?: boolean;
  /** Refetches the appointment's `hasReviewed` flag after a review is submitted. */
  onReviewSubmitted?: () => void;
  /** Condensed layout for the dashboard's recent appointments list. */
  compact?: boolean;
  className?: string;
}

export function PatientAppointmentCard({
  appointment,
  onCancel,
  isCancelling = false,
  cancelDisabled = false,
  payDisabled = false,
  onReviewSubmitted,
  compact = false,
  className,
}: PatientAppointmentCardProps) {
  const paymentLabel = getAppointmentPaymentStatus(appointment.paymentStatus);
  const isPaid = paymentLabel === "Paid";
  const isPending = appointment.status === "pending";
  const canCancel = isPending && typeof onCancel === "function";
  // Pay Now is only offered for an unpaid booking that is still pending. Once
  // the verified payment confirms it (or it is cancelled), the button is gone.
  const canPay = isPending && paymentLabel === "Unpaid";

  const details = [
    {
      label: "Date",
      value: formatAppointmentDate(appointment.date),
      icon: CalendarDays,
    },
    {
      label: "Time",
      value: formatTimeRange(appointment.startTime, appointment.endTime),
      icon: Clock,
    },
    {
      label: "Consultation fee",
      value: formatCurrency(appointment.fee, appointment.currency),
      icon: Wallet,
    },
    {
      label: "Clinic",
      value: appointment.clinicName || "Not specified",
      icon: Building2,
    },
  ];

  return (
    <Card
      className={cn(
        "h-full transition-shadow duration-200 hover:shadow-md",
        appointment.status === "cancelled" && "bg-muted/20",
        className,
      )}
    >
      <CardContent className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-12 shrink-0 ring-2 ring-primary/10">
              {appointment.doctorImage ? (
                <AvatarImage
                  src={appointment.doctorImage}
                  alt={appointment.doctorName}
                />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                {getInitials(appointment.doctorName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                {appointment.doctorName}
              </p>
              <p className="truncate text-xs text-muted-foreground sm:text-sm">
                {appointment.department || "General consultation"}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <AppointmentStatusBadge status={appointment.status} />
            <BookingPaymentBadge status={paymentLabel} />
          </div>
        </div>

        {compact ? (
          <div className="grid gap-2.5 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-primary" />
              <span className="truncate text-foreground">
                {formatAppointmentDateShort(appointment.date)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-primary" />
              <span className="truncate text-foreground">
                {formatTimeRange(appointment.startTime, appointment.endTime)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ConsultationModeBadge mode={appointment.mode} />
            </div>
            <div className="flex items-center gap-2">
              <Wallet className="size-4 shrink-0 text-primary" />
              <span className="truncate font-medium text-foreground">
                {formatCurrency(appointment.fee, appointment.currency)}
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {details.map((detail) => {
                const Icon = detail.icon;

                return (
                  <div
                    key={detail.label}
                    className="flex items-start gap-2.5 rounded-xl bg-muted/50 p-3"
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        {detail.label}
                      </p>
                      <p className="mt-0.5 text-sm font-medium break-words text-foreground">
                        {detail.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-auto flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <ConsultationModeBadge mode={appointment.mode} />
                {isPending ? (
                  <span className="text-xs text-muted-foreground">
                    {isPaid
                      ? "Payment received. Your appointment is being confirmed."
                      : "Complete payment to confirm, or cancel while pending."}
                  </span>
                ) : isPaid ? (
                  <span className="text-xs text-muted-foreground">
                    Payment received for this consultation.
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                {canPay ? (
                  <PayNowButton
                    bookingId={appointment.id}
                    slotId={appointment.slotId}
                    disabled={isCancelling || payDisabled}
                    className="h-8 w-auto rounded-lg px-3 text-xs"
                  />
                ) : null}
                {canCancel ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => onCancel?.(appointment)}
                    disabled={isCancelling || cancelDisabled}
                    aria-busy={isCancelling}
                    aria-label={`Cancel appointment with ${appointment.doctorName}`}
                    className="h-8 px-3"
                  >
                    {isCancelling ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Ban className="size-3.5" />
                    )}
                    {isCancelling ? "Cancelling…" : "Cancel Appointment"}
                  </Button>
                ) : null}
                <AppointmentReview
                  appointment={appointment}
                  disabled={isCancelling || payDisabled}
                  onReviewSubmitted={onReviewSubmitted}
                />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default PatientAppointmentCard;
