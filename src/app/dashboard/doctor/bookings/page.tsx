"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileText,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  ShieldAlert,
  Stethoscope,
  UserRound,
  Video,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";
import {
  BookingPaymentBadge,
  BookingStatusBadge,
} from "@/components/dashboard/shared/BookingStatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAsyncData } from "@/hooks/use-async-data";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { getApiErrorMessage } from "@/lib/api-error";
import { useSession } from "@/lib/auth-client";
import { formatBookingDateTime, formatTaka } from "@/lib/booking-format";
import { dashboardHomeForRole, roleMeta } from "@/lib/navigation";
import {
  formatAppointmentDate,
  formatAppointmentDateShort,
  formatTimeRange,
  getInitials,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { bookingService } from "@/services/booking.service";
import type { BookingRecord, DoctorBookingsData } from "@/types/booking";
import type { UserRole } from "@/types";

/** ISO timestamp → milliseconds, so two snapshots of a booking can be compared. */
function timestampOf(value: string | null | undefined): number {
  if (!value) return 0;

  const time = Date.parse(value);

  return Number.isNaN(time) ? 0 : time;
}

/**
 * A doctor may only finish a consultation that is still pending or confirmed —
 * completed and cancelled bookings are never re-completable (the backend
 * enforces the same rule atomically).
 */
function isCompletable(booking: BookingRecord): boolean {
  const status = String(booking.status || booking.bookingStatus || "")
    .trim()
    .toLowerCase();

  return status === "pending" || status === "confirmed";
}

function CenteredLoading({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

function DoctorAccessDenied({ role }: { role?: UserRole }) {
  const meta = role ? roleMeta[role] : null;

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <CardTitle>Doctor access only</CardTitle>
          <CardDescription>
            {meta
              ? `Booking requests belong to a doctor's own workspace. You are signed in as ${meta.label.toLowerCase()}.`
              : "Booking requests are only available to doctor accounts."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Link
            href={dashboardHomeForRole(role)}
            className={cn(buttonVariants({ size: "lg" }), "justify-center")}
          >
            {meta ? `Go to ${meta.workspace}` : "Go to dashboard"}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  accent: "teal" | "amber" | "emerald" | "rose";
}) {
  const accents = {
    teal: "bg-primary/10 text-primary",
    amber: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    rose: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
  } as const;

  return (
    <Card className="rounded-2xl">
      <CardContent className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            accents[accent],
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}

function DetailField({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-0.5 text-sm font-medium break-words text-foreground">
        {value || "—"}
      </div>
    </div>
  );
}

function DoctorBookingsContent({
  email,
  doctorName,
}: {
  email: string;
  doctorName: string;
}) {
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(
    null,
  );
  const [detailLoadingId, setDetailLoadingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const loadBookings = useCallback(
    () => bookingService.getDoctorBookings(email).then((response) => response.data),
    [email],
  );

  const { data, isLoading, isRefreshing, error, reload, refresh } =
    useAsyncData<DoctorBookingsData>(
      loadBookings,
      "We couldn't load your booking requests right now.",
    );

  // A patient's Stripe payment is confirmed by the backend webhook, not by
  // anything on this page. Resync from the backend on focus/visibility and
  // while the page stays open so the same booking flips to Paid/Confirmed here.
  useAutoRefresh(refresh, { intervalMs: 15000 });

  const bookings = data?.bookings ?? [];
  const stats = data?.stats ?? {
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    paid: 0,
    unpaid: 0,
  };

  // The detail dialog always shows the freshest backend record: if an
  // auto-refresh brought a newer version of the selected booking, prefer it
  // over the snapshot fetched when the dialog was opened.
  const selectedFromList = selectedBooking
    ? (bookings.find((booking) => booking.id === selectedBooking.id) ?? null)
    : null;
  const activeBooking =
    selectedBooking && selectedFromList
      ? timestampOf(selectedFromList.updatedAt) >
        timestampOf(selectedBooking.updatedAt)
        ? selectedFromList
        : selectedBooking
      : (selectedBooking ?? selectedFromList);

  /**
   * Marks this consultation as finished for the signed-in doctor. The backend
   * verifies the JWT, the ownership and the current status, so a patient or a
   * different doctor can never trigger this transition.
   */
  const completeBooking = async (booking: BookingRecord) => {
    if (completingId) return;

    setCompletingId(booking.id);

    try {
      await bookingService.completeDoctorBooking(booking.id, email);

      toast.success("Appointment marked as completed", {
        description: `The consultation with ${booking.patientName} is now completed.`,
      });

      // Quiet refetch so the badge flips to Completed in place (and the open
      // detail dialog picks up the newer record) without a skeleton flash.
      refresh();
    } catch (completeError) {
      toast.error("Couldn't complete this appointment", {
        description: getApiErrorMessage(
          completeError,
          "The appointment status was not changed.",
        ),
      });

      // Resync in case the status changed elsewhere (another device, cancel).
      refresh();
    } finally {
      setCompletingId(null);
    }
  };

  const openBookingDetails = async (booking: BookingRecord) => {
    setSelectedBooking(booking);
    setDetailLoadingId(booking.id);

    try {
      const response = await bookingService.getDoctorBooking(booking.id, email);

      setSelectedBooking((current) =>
        current && current.id === booking.id ? response.data.booking : current,
      );
    } catch (detailError) {
      toast.error("Couldn't refresh booking details", {
        description: getApiErrorMessage(
          detailError,
          "Showing the details loaded with the request list.",
        ),
      });
    } finally {
      setDetailLoadingId((current) =>
        current === booking.id ? null : current,
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Doctor Dashboard"
        title="Booking Requests"
        description={`Review consultation requests patients have booked with ${
          doctorName || "you"
        }. Only your own bookings are shown.`}
        actions={
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={refresh}
            disabled={isLoading || isRefreshing}
            aria-busy={isRefreshing}
          >
            <RefreshCw
              aria-hidden="true"
              className={cn(
                "size-4",
                (isLoading || isRefreshing) && "animate-spin",
              )}
            />
            {isRefreshing ? "Refreshing…" : "Refresh"}
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total requests"
          value={stats.total}
          hint="All booking requests on record"
          icon={CalendarCheck}
          accent="teal"
        />
        <StatTile
          label="Pending"
          value={stats.pending}
          hint="Waiting for confirmation"
          icon={CalendarClock}
          accent="amber"
        />
        <StatTile
          label="Paid"
          value={stats.paid}
          hint="Payment verified"
          icon={CreditCard}
          accent="emerald"
        />
        <StatTile
          label="Unpaid"
          value={stats.unpaid}
          hint="Payment not received yet"
          icon={Wallet}
          accent="rose"
        />
      </div>

      {isLoading && !data ? (
        <div
          role="status"
          aria-live="polite"
          aria-label="Loading booking requests"
          className="space-y-3 rounded-2xl border border-border/70 bg-card p-4"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Couldn't load booking requests"
          description={error}
          onRetry={reload}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No booking requests yet"
          description="When patients book one of your consultation slots, their requests will appear here with contact details, symptoms, and payment status."
          action={
            <Link
              href="/dashboard/doctor/analytics"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              <CalendarClock className="size-4" />
              Manage availability
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <Table className="min-w-[1040px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-3">Patient</TableHead>
                  <TableHead className="px-3">Doctor</TableHead>
                  <TableHead className="px-3">Date &amp; time</TableHead>
                  <TableHead className="px-3">Mode</TableHead>
                  <TableHead className="px-3">Fee</TableHead>
                  <TableHead className="px-3">Booking</TableHead>
                  <TableHead className="px-3">Payment</TableHead>
                  <TableHead className="px-3">Requested</TableHead>
                  <TableHead className="px-3 text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const isOnline =
                    String(booking.mode).toLowerCase() === "online";
                  const ModeIcon = isOnline ? Video : Building2;

                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="px-3 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                            {getInitials(booking.patientName)}
                          </span>
                          <div className="min-w-0 max-w-56">
                            <p className="truncate text-sm font-medium text-foreground">
                              {booking.patientName}
                            </p>
                            <p
                              className="truncate text-xs text-muted-foreground"
                              title={booking.patientEmail}
                            >
                              {booking.patientEmail || "No email"}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {booking.contactPhone || "No phone"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-3 whitespace-nowrap">
                        <p className="max-w-40 truncate text-sm font-medium text-foreground">
                          {booking.doctorName}
                        </p>
                        <p className="max-w-40 truncate text-xs text-muted-foreground">
                          {booking.department || booking.clinicName || "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-3 whitespace-nowrap">
                        <p className="text-sm text-foreground">
                          {formatAppointmentDateShort(booking.date)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatTimeRange(booking.startTime, booking.endTime)}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
                            isOnline
                              ? "bg-primary/10 text-primary ring-primary/20"
                              : "bg-muted text-foreground/80 ring-border",
                          )}
                        >
                          <ModeIcon className="size-3.5" />
                          {booking.mode || "In-Person"}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-3 font-medium whitespace-nowrap tabular-nums text-foreground">
                        {formatTaka(booking.fee)}
                      </TableCell>
                      <TableCell className="px-3 py-3 whitespace-nowrap">
                        <BookingStatusBadge status={booking.bookingStatus} />
                      </TableCell>
                      <TableCell className="px-3 py-3 whitespace-nowrap">
                        <BookingPaymentBadge status={booking.paymentStatus} />
                      </TableCell>
                      <TableCell className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground">
                        {formatBookingDateTime(booking.createdAt)}
                      </TableCell>
                      <TableCell className="px-3 py-3 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5 whitespace-nowrap">
                          {isCompletable(booking) && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => void completeBooking(booking)}
                              disabled={completingId !== null}
                              aria-busy={completingId === booking.id}
                              aria-label={`Mark appointment with ${booking.patientName} as completed`}
                            >
                              {completingId === booking.id ? (
                                <Loader2
                                  aria-hidden="true"
                                  className="size-3.5 animate-spin"
                                />
                              ) : (
                                <CheckCircle2
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                              )}
                              Complete
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void openBookingDetails(booking)}
                            aria-label={`View booking request from ${booking.patientName}`}
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            View
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog
        open={selectedBooking !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null);
        }}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Booking request details</DialogTitle>
            <DialogDescription>
              Full details submitted by the patient for this consultation.
            </DialogDescription>
          </DialogHeader>

          {activeBooking && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {getInitials(activeBooking.patientName)}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <UserRound
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-primary"
                      />
                      <span className="break-words">
                        {activeBooking.patientName}
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] break-all text-muted-foreground">
                      Booking ID: {activeBooking.bookingId}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <BookingStatusBadge
                    status={activeBooking.bookingStatus}
                  />
                  <BookingPaymentBadge
                    status={activeBooking.paymentStatus}
                  />
                </div>
              </div>

              {detailLoadingId === activeBooking.id && (
                <p
                  role="status"
                  className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
                >
                  <Loader2
                    aria-hidden="true"
                    className="size-3.5 animate-spin"
                  />
                  Refreshing latest booking status…
                </p>
              )}

              <div className="grid gap-x-4 gap-y-4 rounded-xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-2">
                <DetailField
                  label="Patient name"
                  value={activeBooking.patientName}
                />
                <DetailField
                  label="Patient ID"
                  value={
                    <span className="font-mono text-xs break-all">
                      {activeBooking.patientId || "—"}
                    </span>
                  }
                />
                <DetailField
                  label="Patient email"
                  value={
                    <span className="inline-flex items-start gap-1.5 break-all">
                      <Mail
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      {activeBooking.patientEmail || "—"}
                    </span>
                  }
                />
                <DetailField
                  label="Contact phone"
                  value={
                    <span className="inline-flex items-start gap-1.5 break-words">
                      <Phone
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      {activeBooking.contactPhone || "—"}
                    </span>
                  }
                />
                <DetailField
                  label="Doctor"
                  value={
                    <span className="inline-flex items-start gap-1.5 break-words">
                      <Stethoscope
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      {activeBooking.doctorName}
                    </span>
                  }
                />
                <DetailField
                  label="Department / Clinic"
                  value={
                    [activeBooking.department, activeBooking.clinicName]
                      .filter(Boolean)
                      .join(" · ") || "—"
                  }
                />
                <DetailField
                  label="Appointment date"
                  value={formatAppointmentDate(activeBooking.date)}
                />
                <DetailField
                  label="Time"
                  value={
                    <span className="inline-flex items-start gap-1.5">
                      <Clock
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      {formatTimeRange(
                        activeBooking.startTime,
                        activeBooking.endTime,
                      )}
                    </span>
                  }
                />
                <DetailField
                  label="Consultation mode"
                  value={
                    <span className="inline-flex items-start gap-1.5">
                      {String(activeBooking.mode).toLowerCase() === "online" ? (
                        <Video
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-primary"
                        />
                      ) : (
                        <Building2
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-primary"
                        />
                      )}
                      {activeBooking.mode || "—"}
                    </span>
                  }
                />
                <DetailField
                  label="Consultation fee"
                  value={
                    <span className="font-semibold text-primary">
                      {formatTaka(activeBooking.fee)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        ({activeBooking.currency})
                      </span>
                    </span>
                  }
                />
                <DetailField
                  label="Booking status"
                  value={
                    <BookingStatusBadge
                      status={activeBooking.bookingStatus}
                    />
                  }
                />
                <DetailField
                  label="Payment status"
                  value={
                    <BookingPaymentBadge
                      status={activeBooking.paymentStatus}
                    />
                  }
                />
                <DetailField
                  label="Requested on"
                  value={formatBookingDateTime(activeBooking.createdAt)}
                />
                <DetailField
                  label="Last updated"
                  value={formatBookingDateTime(activeBooking.updatedAt)}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-border/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    <FileText
                      aria-hidden="true"
                      className="size-3.5 text-primary"
                    />
                    Primary Symptoms / Reason for Visit
                  </p>
                  <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-foreground">
                    {activeBooking.primarySymptoms || "Not provided"}
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-border/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    <FileText
                      aria-hidden="true"
                      className="size-3.5 text-primary"
                    />
                    Relevant Medical History
                  </p>
                  <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-foreground">
                    {activeBooking.medicalHistory || "None provided"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DoctorBookingsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;
  const role = user?.role as UserRole | undefined;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/sign-in");
    }
  }, [isPending, user, router]);

  if (isPending) {
    return <CenteredLoading message="Checking your session…" />;
  }

  if (!user) {
    return <CenteredLoading message="Redirecting to sign in…" />;
  }

  if (role !== "doctor") {
    return <DoctorAccessDenied role={role} />;
  }

  return (
    <DoctorBookingsContent
      email={user.email}
      doctorName={user.name || "you"}
    />
  );
}
