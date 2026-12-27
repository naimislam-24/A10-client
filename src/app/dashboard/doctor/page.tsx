"use client";

import { useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format, isValid } from "date-fns";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  MessageSquareText,
  Plus,
  ShieldAlert,
  Star,
  Users,
  Video,
  Wallet,
} from "lucide-react";

import EarningsChart from "@/components/dashboard/charts/EarningsChart";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { StatCard } from "@/components/dashboard/shared/StatCard";
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/shared/StatusBadges";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useSession } from "@/lib/auth-client";
import { dashboardHomeForRole, roleMeta } from "@/lib/navigation";
import {
  formatAppointmentDateShort,
  formatTime,
  formatTimeRange,
  getInitials,
  parseDateOnly,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { doctorDashboardService } from "@/services/doctor-dashboard.service";
import type {
  DoctorDashboardAppointment,
  DoctorDashboardData,
  DoctorDashboardReview,
  DoctorDashboardScheduleItem,
} from "@/types/doctor-dashboard";
import type { UserRole } from "@/types";

const avatarColors = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
];

function normalizeRole(value: unknown): UserRole | undefined {
  const role = String(value ?? "").trim().toLowerCase();

  return role === "admin" || role === "doctor" || role === "patient"
    ? role
    : undefined;
}

function formatMoney(amount: number, currency = "BDT"): string {
  const value = Number.isFinite(amount) ? amount : 0;
  const code = String(currency || "BDT").toUpperCase();
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  });

  return code === "BDT" ? `৳${formatted}` : `${code} ${formatted}`;
}

function formatLongDate(dateString: string): string {
  const parsed = parseDateOnly(dateString);

  return parsed ? format(parsed, "EEEE, MMMM d, yyyy") : dateString;
}

function formatWeekRange(start: string, end: string): string {
  const startDate = parseDateOnly(start);
  const endDate = parseDateOnly(end);

  if (!startDate || !endDate) return `${start} – ${end}`;

  return `${format(startDate, "MMM d")} – ${format(endDate, "MMM d, yyyy")}`;
}

function formatReviewDate(value: string | null): string {
  if (!value) return "";

  const date = new Date(value);

  return isValid(date) ? format(date, "MMM d, yyyy") : "";
}

function formatSignedPercent(value: number): string {
  return `${value > 0 ? "+" : ""}${value}%`;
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
              ? `The doctor dashboard belongs to a doctor's own workspace. You are signed in as ${meta.label.toLowerCase()}.`
              : "The doctor dashboard is only available to doctor accounts."}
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

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-32 rounded-lg" />
          <Skeleton className="h-8 w-40 rounded-lg" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

function ScheduleRow({
  item,
  index,
}: {
  item: DoctorDashboardScheduleItem;
  index: number;
}) {
  const isOnline = item.mode === "Online";
  const TypeIcon = isOnline ? Video : MapPin;
  const isDone = item.status === "completed";

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/60",
        isDone && "opacity-70",
      )}
    >
      <div className="w-16 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
        {formatTime(item.time)}
      </div>
      <div className="relative flex flex-col items-center self-stretch">
        <span
          className={cn(
            "mt-1 size-2.5 rounded-full ring-4",
            isDone
              ? "bg-emerald-500 ring-emerald-500/15"
              : item.status === "confirmed"
                ? "bg-sky-500 ring-sky-500/15"
                : "bg-amber-500 ring-amber-500/15",
          )}
        />
        <span className="mt-1 w-px flex-1 bg-border" />
      </div>
      <Avatar className="size-9 shrink-0">
        {item.patientImage && (
          <AvatarImage src={item.patientImage} alt={item.patientName} />
        )}
        <AvatarFallback
          className={cn(
            "text-[11px] font-semibold",
            avatarColors[index % avatarColors.length],
          )}
        >
          {getInitials(item.patientName)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.patientName}</p>
        <p className="truncate text-xs text-muted-foreground">{item.reason}</p>
      </div>
      <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
        <TypeIcon className="size-3.5" />
        {item.mode}
      </span>
      <AppointmentStatusBadge
        status={item.status}
        className="hidden md:inline-flex"
      />
    </div>
  );
}

function UpcomingAppointmentsTable({
  appointments,
}: {
  appointments: DoctorDashboardAppointment[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">Patient</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Schedule</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.map((appointment, index) => {
          const isOnline = appointment.mode === "Online";
          const TypeIcon = isOnline ? Video : MapPin;

          return (
            <TableRow key={appointment.id}>
              <TableCell className="pl-4">
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-8 shrink-0">
                    {appointment.patientImage && (
                      <AvatarImage
                        src={appointment.patientImage}
                        alt={appointment.patientName}
                      />
                    )}
                    <AvatarFallback
                      className={cn(
                        "text-[11px] font-semibold",
                        avatarColors[index % avatarColors.length],
                      )}
                    >
                      {getInitials(appointment.patientName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {appointment.patientName}
                    </p>
                    <p className="max-w-44 truncate text-xs text-muted-foreground">
                      {appointment.patientEmail || "Patient"}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <TypeIcon className="size-3.5 shrink-0" />
                  {appointment.mode}
                </span>
              </TableCell>
              <TableCell>
                <p className="text-sm whitespace-nowrap">
                  {formatTimeRange(appointment.startTime, appointment.endTime)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatAppointmentDateShort(appointment.date)}
                </p>
              </TableCell>
              <TableCell>
                <AppointmentStatusBadge status={appointment.status} />
              </TableCell>
              <TableCell>
                <PaymentStatusBadge status={appointment.paymentStatus} />
              </TableCell>
              <TableCell>
                <Link
                  href="/dashboard/doctor/bookings"
                  aria-label={`View booking for ${appointment.patientName}`}
                  className="inline-flex rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ChevronRight className="size-4" />
                </Link>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function ReviewItem({
  review,
  index,
  isLast,
}: {
  review: DoctorDashboardReview;
  index: number;
  isLast: boolean;
}) {
  return (
    <div className={cn("space-y-1.5", !isLast && "border-b pb-4")}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar className="size-7 shrink-0">
            {review.patientImage && (
              <AvatarImage src={review.patientImage} alt={review.patientName} />
            )}
            <AvatarFallback
              className={cn(
                "text-[10px] font-semibold",
                avatarColors[index % avatarColors.length],
              )}
            >
              {getInitials(review.patientName)}
            </AvatarFallback>
          </Avatar>
          <span className="truncate text-sm font-medium">
            {review.patientName}
          </span>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {formatReviewDate(review.createdAt)}
        </span>
      </div>
      <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, starIndex) => (
          <Star
            key={starIndex}
            className={cn(
              "size-3",
              starIndex < review.rating
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/30",
            )}
          />
        ))}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {review.comment || "No written comment."}
      </p>
    </div>
  );
}

function DoctorDashboardContent({
  email,
  fallbackName,
}: {
  email: string;
  fallbackName: string;
}) {
  const loadDashboard = useCallback(
    () =>
      doctorDashboardService
        .getDashboard(email)
        .then((response) => response.data),
    [email],
  );

  const { data, isLoading, error, reload, refresh } =
    useAsyncData<DoctorDashboardData>(
      loadDashboard,
      "We couldn't load your dashboard right now.",
    );

  // Payments and bookings update on the server (e.g. via the Stripe webhook),
  // so keep the overview in sync while it stays open.
  useAutoRefresh(refresh, { intervalMs: 15000 });

  if (isLoading && !data) {
    return <DashboardSkeleton />;
  }

  if (error && !data) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Your day at a glance
          </h2>
          <p className="text-sm text-muted-foreground">
            Live overview of your appointments, earnings, and patients.
          </p>
        </div>
        <ErrorState
          title="Couldn't load your dashboard"
          description={error}
          onRetry={reload}
        />
      </div>
    );
  }

  if (!data) return null;

  const doctor = data.doctor;
  const todayStats = data.stats.todayAppointments;
  const patientStats = data.stats.totalPatients;
  const earningsStats = data.stats.weeklyEarnings;
  const ratingStats = data.stats.averageRating;
  const weekly = data.weeklyEarnings;

  const specialization = [doctor.department, doctor.specialtyTitle]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" · ");

  const todayHint =
    todayStats.total === 0
      ? "No appointments scheduled today"
      : todayStats.remaining === 0
        ? "All consultations completed"
        : `${todayStats.remaining} remaining${
            todayStats.nextTime
              ? ` · Next at ${formatTime(todayStats.nextTime)}`
              : ""
          }`;

  const patientTrend =
    patientStats.growthPercent !== null
      ? {
          value: formatSignedPercent(patientStats.growthPercent),
          direction:
            patientStats.growthPercent >= 0
              ? ("up" as const)
              : ("down" as const),
          positive: patientStats.growthPercent >= 0,
          label: "vs last month",
        }
      : undefined;

  const patientHint =
    patientTrend === undefined
      ? patientStats.total === 0
        ? "No patients yet"
        : patientStats.newThisMonth > 0
          ? `${patientStats.newThisMonth} new this month`
          : "No new patients this month"
      : undefined;

  const earningsTrend =
    earningsStats.percentChange !== null
      ? {
          value: formatSignedPercent(earningsStats.percentChange),
          direction:
            earningsStats.percentChange >= 0
              ? ("up" as const)
              : ("down" as const),
          positive: earningsStats.percentChange >= 0,
          label: "vs last week",
        }
      : undefined;

  const earningsHint =
    earningsTrend === undefined
      ? earningsStats.total > 0
        ? "No paid earnings last week"
        : "No paid appointments this week"
      : undefined;

  const ratingHint =
    ratingStats.reviewCount > 0
      ? `From ${ratingStats.reviewCount} review${ratingStats.reviewCount === 1 ? "" : "s"}`
      : "No reviews yet";

  const scheduleSummary =
    todayStats.total === 0
      ? "No consultations scheduled for today."
      : `${todayStats.total} consultation${
          todayStats.total === 1 ? "" : "s"
        } · ${todayStats.completed} completed, ${todayStats.remaining} remaining`;

  const hasWeeklyEarnings =
    weekly.total > 0 || weekly.days.some((day) => day.earnings > 0);

  return (
    <div id="overview" className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Your day at a glance
          </h2>
          <p className="text-sm text-muted-foreground">
            {formatLongDate(data.today)}
            {specialization ? ` · ${specialization}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="h-8 gap-1.5 rounded-lg px-2.5 text-muted-foreground"
          >
            <CalendarDays className="size-3.5" />
            This week · {formatWeekRange(weekly.weekStart, weekly.weekEnd)}
          </Badge>
          <Link
            href="/dashboard/doctor/analytics"
            className={cn(buttonVariants({ variant: "outline" }), "gap-1.5")}
          >
            <Clock className="size-4" />
            Manage availability
          </Link>
          <Link
            href="/dashboard/doctor/analytics#add-slot"
            className={cn(buttonVariants(), "gap-1.5")}
          >
            <Plus className="size-4" />
            Add slot
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's appointments"
          value={todayStats.total}
          hint={todayHint}
          icon={CalendarCheck}
          accent="emerald"
        />
        <StatCard
          title="Total patients"
          value={patientStats.total}
          hint={patientHint}
          trend={patientTrend}
          icon={Users}
          accent="sky"
        />
        <StatCard
          title="This week's earnings"
          value={formatMoney(earningsStats.total, earningsStats.currency)}
          hint={earningsHint}
          trend={earningsTrend}
          icon={Wallet}
          accent="violet"
        />
        <StatCard
          title="Average rating"
          value={
            ratingStats.rating !== null ? ratingStats.rating.toFixed(1) : "—"
          }
          hint={ratingHint}
          icon={Star}
          accent="amber"
        />
      </div>

      {/* Schedule + earnings */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card id="schedule" className="scroll-mt-24 lg:col-span-2">
          <CardHeader>
            <CardTitle>Today&apos;s schedule</CardTitle>
            <CardDescription>{scheduleSummary}</CardDescription>
            <CardAction>
              <Badge variant="secondary" className="gap-1.5">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-1">
            {data.todaySchedule.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="No consultations today"
                description="You have no appointments scheduled for today. New bookings will appear here automatically."
                className="border-0 bg-transparent py-8"
              />
            ) : (
              data.todaySchedule.map((item, index) => (
                <ScheduleRow key={item.id} item={item} index={index} />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly earnings</CardTitle>
            <CardDescription>
              {formatWeekRange(weekly.weekStart, weekly.weekEnd)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  {formatMoney(weekly.total, weekly.currency)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {weekly.percentChange !== null ? (
                    <>
                      <span
                        className={cn(
                          "font-medium",
                          weekly.percentChange >= 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400",
                        )}
                      >
                        {formatSignedPercent(weekly.percentChange)}
                      </span>{" "}
                      vs last week
                    </>
                  ) : weekly.previousWeekTotal > 0 ? (
                    <>Last week: {formatMoney(weekly.previousWeekTotal, weekly.currency)}</>
                  ) : (
                    <>No paid earnings recorded this week.</>
                  )}
                </p>
              </div>
              <Badge variant="secondary">Paid only</Badge>
            </div>
            {hasWeeklyEarnings ? (
              <EarningsChart data={weekly.days} currency={weekly.currency} />
            ) : (
              <EmptyState
                icon={Wallet}
                title="No earnings this week"
                description="Earnings appear here once an appointment payment is successfully completed."
                className="border-0 bg-transparent py-8"
              />
            )}
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            <Wallet className="mr-1.5 size-3.5" />
            Last week: {formatMoney(weekly.previousWeekTotal, weekly.currency)} ·
            only successfully paid appointments are counted.
          </CardFooter>
        </Card>
      </div>

      {/* Appointments + reviews */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card id="appointments" className="scroll-mt-24 lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming appointments</CardTitle>
            <CardDescription>
              Confirmed and pending bookings
              {data.upcomingTotal > 0 ? ` · ${data.upcomingTotal} total` : ""}.
            </CardDescription>
            <CardAction>
              <Link
                href="/dashboard/doctor/bookings"
                className="flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0">
            {data.upcomingAppointments.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming appointments"
                description="New bookings from patients will show up here."
                className="mx-4 border-0 bg-transparent py-8"
              />
            ) : (
              <UpcomingAppointmentsTable
                appointments={data.upcomingAppointments}
              />
            )}
          </CardContent>
        </Card>

        <Card id="reviews" className="scroll-mt-24">
          <CardHeader>
            <CardTitle>Recent reviews</CardTitle>
            <CardDescription>What your patients are saying.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.recentReviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="No reviews yet"
                description="Patient reviews will appear here after completed consultations."
                className="border-0 bg-transparent py-8"
              />
            ) : (
              data.recentReviews.map((review, index) => (
                <ReviewItem
                  key={review.id}
                  review={review}
                  index={index}
                  isLast={index === data.recentReviews.length - 1}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <p className="sr-only">
        Dashboard for {doctor.name || fallbackName || "doctor"} ({doctor.email}).
      </p>
    </div>
  );
}

export default function DoctorDashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;
  const role = normalizeRole(user?.role);

  useEffect(() => {
    if (!isPending && !user) {
      const intended = "/dashboard/doctor";

      router.replace(`/sign-in?redirect=${encodeURIComponent(intended)}`);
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
    <DoctorDashboardContent
      email={user.email}
      fallbackName={user.name || "Doctor"}
    />
  );
}
