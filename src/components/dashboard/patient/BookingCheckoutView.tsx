"use client";

import { useCallback } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Lock,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  UserRound,
  Video,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { usePatientSession } from "@/components/dashboard/patient/PatientDashboardProvider";
import {
  BookingPaymentBadge,
  BookingStatusBadge,
} from "@/components/dashboard/shared/BookingStatusBadge";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";
import { PayNowButton } from "@/components/payment/PayNowButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/use-async-data";
import { formatBookingDateTime, formatTaka } from "@/lib/booking-format";
import {
  formatAppointmentDate,
  formatTimeRange,
  getInitials,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { bookingService } from "@/services/booking.service";
import type { BookingData } from "@/types/booking";

function SummaryRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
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

export function BookingCheckoutLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading booking summary"
      className="space-y-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-3 w-32 rounded-lg" />
        <Skeleton className="h-8 w-72 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-full max-w-xl rounded-lg" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export function BookingCheckoutView({ bookingId }: { bookingId: string }) {
  const patient = usePatientSession();

  const loadBooking = useCallback(() => {
    if (!bookingId) return Promise.reject(new Error("Booking not found"));

    return bookingService
      .getBooking(bookingId, patient.email)
      .then((response) => response.data);
  }, [bookingId, patient.email]);

  const { data, isLoading, error, reload } = useAsyncData<BookingData>(
    loadBooking,
    "We couldn't load this booking right now.",
  );

  if (isLoading) {
    return <BookingCheckoutLoading />;
  }

  if (error || !data?.booking) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Patient Dashboard"
          title="Payment"
          description="Review your consultation booking before payment."
        />
        <ErrorState
          title="Couldn't load this booking"
          description={
            error ||
            "This booking is unavailable. It may belong to another patient or no longer exist."
          }
          onRetry={reload}
        />
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/patient/appointments"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            <CalendarCheck className="size-4" />
            My Appointments
          </Link>
          <Link
            href="/find-specialists"
            className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
          >
            <ArrowLeft className="size-4" />
            Find Specialists
          </Link>
        </div>
      </div>
    );
  }

  const booking = data.booking;
  const isOnline = String(booking.mode).toLowerCase() === "online";
  const ModeIcon = isOnline ? Video : Building2;
  const isUnpaid = booking.paymentStatus.toLowerCase() === "unpaid";
  const isPaid = booking.paymentStatus.toLowerCase() === "paid";
  const isPayable =
    isUnpaid && String(booking.status).toLowerCase() === "pending";
  const doctorHref = booking.doctorId
    ? `/doctors/${booking.doctorId}`
    : "/find-specialists";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patient Dashboard"
        title="Payment"
        description="Your consultation slot is reserved. Review the booking summary and current payment state below."
        actions={
          <Link
            href="/dashboard/patient/appointments"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            <CalendarCheck className="size-4" />
            My Appointments
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {/* Booking summary */}
          <Card className="rounded-2xl">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="text-lg">Consultation Summary</CardTitle>
                  <CardDescription className="mt-1 break-all">
                    Booking ID:{" "}
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {booking.bookingId}
                    </span>
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <BookingStatusBadge status={booking.bookingStatus} />
                  <BookingPaymentBadge status={booking.paymentStatus} />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="flex min-w-0 items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5">
                <Avatar className="size-12 shrink-0 ring-2 ring-primary/10">
                  {booking.doctorImage ? (
                    <AvatarImage
                      src={booking.doctorImage}
                      alt={booking.doctorName}
                    />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {getInitials(booking.doctorName)}
                  </AvatarFallback>
                </Avatar>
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
                <p className="shrink-0 text-right">
                  <span className="block text-[11px] font-medium text-muted-foreground">
                    Fee
                  </span>
                  <span className="text-base font-bold text-primary">
                    {formatTaka(booking.fee)}
                  </span>
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SummaryRow icon={CalendarDays} label="Date">
                  {formatAppointmentDate(booking.date)}
                </SummaryRow>
                <SummaryRow icon={Clock} label="Time">
                  {formatTimeRange(booking.startTime, booking.endTime)}
                </SummaryRow>
                <SummaryRow icon={ModeIcon} label="Consultation mode">
                  {booking.mode || "Not specified"}
                </SummaryRow>
                <SummaryRow icon={Wallet} label="Consultation fee">
                  {formatTaka(booking.fee)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({booking.currency})
                  </span>
                </SummaryRow>
                <SummaryRow icon={MapPin} label="Clinic / Hospital">
                  {booking.clinicName || "Not specified"}
                </SummaryRow>
                <SummaryRow icon={CalendarCheck} label="Booked on">
                  {formatBookingDateTime(booking.createdAt)}
                </SummaryRow>
              </div>

              <div className="border-t border-border/70 pt-4">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <UserRound
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  Patient Details
                </h3>
                <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="min-w-0 rounded-xl border border-border/60 p-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Patient
                    </p>
                    <p className="mt-1 font-medium break-words text-foreground">
                      {booking.patientName}
                    </p>
                    <p className="mt-0.5 flex items-start gap-1.5 text-xs break-all text-muted-foreground">
                      <Mail
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0"
                      />
                      {booking.patientEmail || "—"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border/60 p-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Contact phone
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 font-medium break-words text-foreground">
                      <Phone
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      {booking.contactPhone || "—"}
                    </p>
                    <p className="mt-1 text-[11px] break-all text-muted-foreground">
                      Patient ID: {booking.patientId}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clinical notes */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText
                  aria-hidden="true"
                  className="size-4 text-primary"
                />
                Visit Information
              </CardTitle>
              <CardDescription>
                The details submitted with this booking request.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border/60 bg-muted/20 p-3.5">
                <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Primary Symptoms / Reason for Visit
                </p>
                <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line text-foreground">
                  {booking.primarySymptoms || "Not provided"}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-border/60 bg-muted/20 p-3.5">
                <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  Relevant Medical History
                </p>
                <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line text-foreground">
                  {booking.medicalHistory || "None provided"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment */}
        <div className="min-w-0">
          <Card className="rounded-2xl lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CreditCard aria-hidden="true" className="size-4" />
                </span>
                Payment
              </CardTitle>
              <CardDescription>
                {isPaid
                  ? "This booking is fully paid and confirmed."
                  : "Pay securely with Stripe. Your slot stays reserved until the payment completes."}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">
                    Consultation fee
                  </span>
                  <span className="font-medium text-foreground">
                    {formatTaka(booking.fee)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Total payable</span>
                  <span className="text-xl font-bold text-foreground">
                    {formatTaka(booking.fee)}{" "}
                    <span className="text-xs font-semibold text-muted-foreground">
                      {booking.currency}
                    </span>
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                  <span className="text-muted-foreground">Booking status</span>
                  <BookingStatusBadge status={booking.bookingStatus} />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">Payment status</span>
                  <BookingPaymentBadge status={booking.paymentStatus} />
                </div>
              </div>

              {isPaid ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold">Payment received</p>
                    <p>
                      Your consultation is confirmed. Track it anytime under
                      My Appointments.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <PayNowButton
                    bookingId={booking.id}
                    slotId={booking.slotId}
                    disabled={!isPayable}
                  />

                  {!isPayable && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      This booking is {booking.bookingStatus.toLowerCase()} and
                      can no longer be paid here. Open My Appointments to see
                      its current state.
                    </p>
                  )}

                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl border border-[#14B8A6]/25 bg-[#F0FDFA] p-3.5 text-xs leading-relaxed text-[#0F766E]"
                  >
                    <Lock
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="font-semibold">Secure Stripe checkout</p>
                      <p>
                        You&apos;ll review and pay on Stripe&apos;s hosted
                        page. CareSync never sees or stores your card details,
                        and the appointment is only confirmed after Stripe
                        verifies the payment.
                      </p>
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-col gap-2">
                <Link
                  href={doctorHref}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-10 w-full justify-center",
                  )}
                >
                  <ArrowLeft className="size-4" />
                  Back to Doctor Profile
                </Link>
                <Link
                  href="/dashboard/patient/appointments"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "h-10 w-full justify-center",
                  )}
                >
                  <CalendarCheck className="size-4" />
                  View My Appointments
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
