"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  Stethoscope,
  Video,
} from "lucide-react";
import { toast } from "sonner";

import { AppointmentReview } from "@/components/dashboard/patient/AppointmentReview";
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
import { formatTaka } from "@/lib/booking-format";
import {
  formatAppointmentDate,
  formatTimeRange,
  getInitials,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { paymentService } from "@/services/payment.service";
import type { PaymentVerifyData } from "@/types/payment";

interface PaymentResultCardProps {
  /** Owner-scoped record fetched by the server-side success page. */
  verification: PaymentVerifyData;
  /** Stripe Checkout Session id (verified server-side before rendering). */
  sessionId: string;
  /** Amount captured by Stripe in major units, from the verified session. */
  paidAmount: number;
  /** Uppercase presentment currency of the verified session, e.g. `BDT`. */
  paidCurrency: string;
  /** True: the server already verified this session as paid with Stripe. */
  stripePaid: boolean;
}

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 8;

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof CalendarDays;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/60 bg-muted/20 p-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <div className="mt-0.5 text-sm font-medium break-words text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}

function formatPaidAmount(amount: number, currency: string): string {
  if (currency === "BDT") return formatTaka(amount);

  return `${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${currency}`;
}

/**
 * Payment outcome shown on `/dashboard/patient/success`. The Stripe session
 * was already verified server-side before this renders; while the verified
 * payment is still waiting for the appointment to flip to Confirmed (the
 * webhook settles it), the card polls the owner-scoped verify endpoint and
 * updates in place.
 */
export function PaymentResultCard({
  verification,
  sessionId,
  paidAmount,
  paidCurrency,
  stripePaid,
}: PaymentResultCardProps) {
  const patient = usePatientSession();
  const [result, setResult] = useState<PaymentVerifyData>(verification);
  const pollsRef = useRef(0);
  const stoppedRef = useRef(false);

  // Stripe's answer (verified server-side) always counts as paid; the
  // backend record catches up to it once the webhook settles the payment.
  const isPaid =
    stripePaid ||
    result.paymentStatus === "paid" ||
    result.paymentStatus === "success";
  const isConfirmed =
    result.appointmentStatus === "confirmed" ||
    result.appointmentStatus === "completed";

  // Poll the backend until the verified payment has confirmed the booking
  // (the webhook normally settles this within seconds of returning).
  useEffect(() => {
    if (isConfirmed || stoppedRef.current || !sessionId) return;

    let cancelled = false;
    const timer = window.setInterval(() => {
      if (cancelled || stoppedRef.current) return;

      pollsRef.current += 1;

      if (pollsRef.current > MAX_POLLS) {
        stoppedRef.current = true;
        window.clearInterval(timer);
        return;
      }

      paymentService
        .verifyPayment({ sessionId, bookingId: result.bookingId }, patient.email)
        .then((response) => {
          if (cancelled) return;

          const next = response.data;
          setResult(next);

          if (
            next.appointmentStatus === "confirmed" ||
            next.appointmentStatus === "completed"
          ) {
            stoppedRef.current = true;
            window.clearInterval(timer);

            toast.success("Appointment confirmed", {
              description:
                "Your consultation is confirmed and ready under My Appointments.",
            });
          }
        })
        .catch(() => {
          // Transient network error — the next tick retries.
        });
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isConfirmed, sessionId, patient.email, result.bookingId]);

  const booking = result.booking;
  const isOnline = String(booking.mode).toLowerCase() === "online";
  const ModeIcon = isOnline ? Video : Building2;
  const doctorHref = booking.doctorId
    ? `/doctors/${booking.doctorId}`
    : "/find-specialists";

  return (
    <Card className="rounded-2xl">
      <CardHeader className="items-center text-center">
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full",
            isPaid
              ? "bg-emerald-500/10 text-emerald-600"
              : "bg-amber-500/10 text-amber-600",
          )}
        >
          {isPaid ? (
            <CheckCircle2 aria-hidden="true" className="size-7" />
          ) : (
            <Clock aria-hidden="true" className="size-7" />
          )}
        </span>
        <CardTitle className="text-xl">
          {isPaid ? "Payment successful" : "Payment processing"}
        </CardTitle>
        <CardDescription className="max-w-md">
          {isPaid
            ? "Your payment was verified server-side with Stripe. Your consultation details are below."
            : "We're confirming your payment with Stripe. This usually takes a few seconds."}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Doctor summary */}
        <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
            {getInitials(booking.doctorName)}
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
        </div>

        {/* Visit details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <DetailRow icon={CalendarDays} label="Date">
            {formatAppointmentDate(booking.date)}
          </DetailRow>
          <DetailRow icon={Clock} label="Time">
            {formatTimeRange(booking.startTime, booking.endTime)}
          </DetailRow>
          <DetailRow icon={ModeIcon} label="Consultation mode">
            {booking.mode || "Not specified"}
          </DetailRow>
          <DetailRow icon={Stethoscope} label="Consultation fee">
            {formatTaka(booking.fee)}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              ({booking.currency})
            </span>
          </DetailRow>
          <DetailRow icon={CreditCard} label="Amount paid">
            <span className="font-bold text-emerald-600">
              {formatPaidAmount(paidAmount, paidCurrency)}
            </span>{" "}
            <span className="text-xs font-normal text-muted-foreground">
              via Stripe
            </span>
          </DetailRow>
          <DetailRow icon={CalendarCheck} label="Booked on">
            {booking.createdAt
              ? formatAppointmentDate(booking.createdAt.slice(0, 10))
              : "—"}
          </DetailRow>
        </div>

        {/* Statuses */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Payment
            </span>
            <BookingPaymentBadge status={result.paymentStatus} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Appointment
            </span>
            <BookingStatusBadge status={result.appointmentStatus} />
          </div>
          <p className="w-full text-xs break-all text-muted-foreground">
            Booking ID:{" "}
            <span className="font-mono font-semibold text-foreground">
              {booking.bookingId}
            </span>
          </p>
        </div>

        {isPaid && !isConfirmed && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-xl border border-[#14B8A6]/25 bg-[#F0FDFA] p-3.5 text-xs leading-relaxed text-[#0F766E]"
          >
            <Loader2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 animate-spin"
            />
            <div className="min-w-0 space-y-1">
              <p className="font-semibold">Confirming your appointment</p>
              <p>
                Stripe confirmed the payment. Your appointment flips to
                Confirmed automatically as soon as the verified payment is
                settled — you can safely head to your dashboard.
              </p>
            </div>
          </div>
        )}

        {isConfirmed && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <div className="min-w-0 space-y-1">
              <p className="font-semibold">Appointment confirmed</p>
              <p>
                Your consultation is confirmed. We&apos;ll see you at{" "}
                {formatTimeRange(booking.startTime, booking.endTime)} on{" "}
                {formatAppointmentDate(booking.date)}.
              </p>
            </div>
          </div>
        )}

        {/* Review & rating for this verified, paid consultation */}
        {isPaid && result.bookingId ? (
          <AppointmentReview
            appointment={{
              id: result.bookingId,
              status: result.appointmentStatus,
              paymentStatus: result.paymentStatus,
            }}
          />
        ) : null}

        {/* Actions */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/dashboard/patient"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-10 flex-1 justify-center",
            )}
          >
            <CalendarCheck className="size-4" />
            Go to Dashboard
          </Link>
          <Link
            href="/dashboard/patient/appointments"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 flex-1 justify-center",
            )}
          >
            My Appointments
          </Link>
          <Link
            href={doctorHref}
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              "h-10 flex-1 justify-center",
            )}
          >
            <Stethoscope className="size-4" />
            Doctor Profile
          </Link>
        </div>

        <p className="flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-muted-foreground">
          <Lock
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          Payment verified server-side with Stripe. Card details are handled by
          Stripe and never reach CareSync.
        </p>
      </CardContent>
    </Card>
  );
}
