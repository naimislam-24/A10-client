"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Stethoscope,
  Video,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

import { usePatientSession } from "@/components/dashboard/patient/PatientDashboardProvider";
import {
  BookingPaymentBadge,
  BookingStatusBadge,
} from "@/components/dashboard/shared/BookingStatusBadge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatTaka } from "@/lib/booking-format";
import {
  formatAppointmentDate,
  formatTimeRange,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { paymentService } from "@/services/payment.service";
import type { BookingRecord } from "@/types/booking";
import type { ApiErrorEnvelope } from "@/types/api";

type ReleaseState = "releasing" | "released" | "blocked" | "error";

interface CancelPaymentViewProps {
  bookingId: string;
  doctorId: string;
}

interface ReleaseErrorPayload extends ApiErrorEnvelope {
  data?: { released?: boolean; booking?: BookingRecord };
}

/**
 * Cancel-page body shown after the patient leaves Stripe Checkout without
 * paying. On mount it asks the backend to release the pending slot
 * reservation (owner-scoped, never touches a confirmed or paid booking) and
 * offers Try Again / Return to Doctor Details actions.
 */
export function CancelPaymentView({
  bookingId,
  doctorId,
}: CancelPaymentViewProps) {
  const patient = usePatientSession();
  const [state, setState] = useState<ReleaseState>(
    bookingId ? "releasing" : "error",
  );
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [message, setMessage] = useState(
    bookingId
      ? ""
      : "We couldn't identify the booking behind this payment, so nothing was released.",
  );
  const startedRef = useRef(false);

  const doctorHref = doctorId ? `/doctors/${doctorId}` : "/find-specialists";
  const checkoutHref = `/dashboard/patient/payments/checkout/${bookingId}`;

  const releaseReservation = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    paymentService
      .releasePayment(bookingId, patient.email)
      .then((response) => {
        setBooking(response.data.booking);
        setState("released");
        setMessage(response.message);

        toast.success("Reservation released", {
          description: response.data.slotReleased
            ? "Your consultation slot is available again. You can try the payment or pick another slot."
            : "Your booking no longer holds a slot.",
        });
      })
      .catch((error: unknown) => {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        const fallback =
          "We couldn't release the reservation. Your booking was not changed.";

        if (status === 409) {
          // Confirmed / already paid — the backend refuses to touch it.
          const payload = isAxiosError<ReleaseErrorPayload>(error)
            ? error.response?.data
            : undefined;

          setBooking(payload?.data?.booking ?? null);
          setState("blocked");
          setMessage(
            payload?.message ||
              "This booking is already confirmed, so its reservation was not released.",
          );

          toast.info("Booking unchanged", {
            description:
              payload?.message ||
              "This booking is already confirmed and was not released.",
          });
          return;
        }

        const serverMessage = getApiErrorMessage(error, fallback);

        setState("error");
        setMessage(serverMessage);
        toast.error("Couldn't release the reservation", {
          description: serverMessage,
        });
      });
  }, [bookingId, patient.email]);

  useEffect(() => {
    if (!bookingId) return;

    void releaseReservation();
  }, [releaseReservation, bookingId]);

  const retryRelease = () => {
    if (!bookingId) {
      toast.error("Booking not found", {
        description: "Open your booking again from My Appointments.",
      });
      return;
    }

    startedRef.current = false;
    setState("releasing");
    void releaseReservation();
  };

  const bookingConfirmed =
    booking !== null &&
    (String(booking.status).toLowerCase() === "confirmed" ||
      String(booking.status).toLowerCase() === "completed" ||
      booking.paymentStatus.toLowerCase() === "paid");

  const isOnline = booking
    ? String(booking.mode).toLowerCase() === "online"
    : false;
  const ModeIcon = isOnline ? Video : Building2;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <Card className="rounded-2xl">
        <CardHeader className="items-center text-center">
          <span
            className={cn(
              "flex size-14 items-center justify-center rounded-full",
              state === "blocked"
                ? "bg-emerald-500/10 text-emerald-600"
                : state === "error"
                  ? "bg-rose-500/10 text-rose-600"
                  : "bg-amber-500/10 text-amber-600",
            )}
          >
            {state === "releasing" ? (
              <Loader2 aria-hidden="true" className="size-7 animate-spin" />
            ) : state === "blocked" ? (
              <CheckCircle2 aria-hidden="true" className="size-7" />
            ) : state === "error" ? (
              <AlertCircle aria-hidden="true" className="size-7" />
            ) : (
              <AlertCircle aria-hidden="true" className="size-7" />
            )}
          </span>
          <CardTitle className="text-xl">
            {state === "releasing"
              ? "Cancelling payment…"
              : state === "blocked"
                ? "Your booking was left untouched"
                : state === "error"
                  ? "We couldn't update this booking"
                  : "Payment not completed"}
          </CardTitle>
          <CardDescription className="max-w-md">
            {state === "releasing"
              ? "Releasing your reserved consultation slot — this takes a moment."
              : state === "blocked"
                ? (message ||
                    "This booking is already confirmed, so nothing was released.")
                : state === "error"
                  ? (message ||
                     "Something went wrong while releasing your reservation.")
                  : (message ||
                    "You left the secure checkout before paying, so no charge was made.")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Booking summary (once the backend answered) */}
          {state === "releasing" ? (
            <div className="space-y-2.5" role="status" aria-live="polite">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          ) : booking ? (
            <>
              <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                  {booking.doctorName
                    .split(" ")
                    .map((part) => part[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Stethoscope
                      aria-hidden="true"
                      className="size-4 shrink-0 text-primary"
                    />
                    <span className="break-words">{booking.doctorName}</span>
                  </p>
                  <p className="mt-0.5 text-xs break-words text-muted-foreground">
                    {[booking.department, booking.clinicName]
                      .filter(Boolean)
                      .join(" · ") || "Consultation"}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Fee
                  </p>
                  <p className="text-base font-bold text-primary">
                    {formatTaka(booking.fee)}
                  </p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl border border-border/60 p-3 text-sm">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  <span className="font-medium text-foreground">
                    {formatAppointmentDate(booking.date)}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-border/60 p-3 text-sm">
                  <Clock
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  <span className="font-medium text-foreground">
                    {formatTimeRange(booking.startTime, booking.endTime)}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-border/60 p-3 text-sm">
                  <ModeIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  <span className="font-medium text-foreground">
                    {booking.mode || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 p-3 text-sm">
                  <BookingStatusBadge status={booking.bookingStatus} />
                  <BookingPaymentBadge status={booking.paymentStatus} />
                </div>
              </div>
            </>
          ) : null}

          {/* Actions */}
          <div className="flex flex-col gap-2 sm:flex-row">
            {state === "error" ? (
              <button
                type="button"
                onClick={retryRelease}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 flex-1 justify-center",
                )}
              >
                <Loader2 className="size-4" />
                Try again
              </button>
            ) : bookingConfirmed ? (
              <Link
                href="/dashboard/patient/appointments"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 flex-1 justify-center",
                )}
              >
                <CalendarCheck className="size-4" />
                View My Appointments
              </Link>
            ) : (
              <Link
                href={checkoutHref}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 flex-1 justify-center",
                )}
              >
                <CreditCard className="size-4" />
                Try Again
              </Link>
            )}

            <Link
              href={doctorHref}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 flex-1 justify-center",
              )}
            >
              <ArrowLeft className="size-4" />
              Return to Doctor Details
            </Link>
          </div>

          <Link
            href="/dashboard/patient/appointments"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              "h-10 w-full justify-center",
            )}
          >
            <CalendarCheck className="size-4" />
            My Appointments
          </Link>

          <p className="flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted-foreground">
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            Only unpaid, pending bookings release their slot here — a booking
            that is already confirmed or paid is never changed.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
