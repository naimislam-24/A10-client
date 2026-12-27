"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  XCircle,
} from "lucide-react";

import { PatientAppointmentCard } from "@/components/dashboard/patient/PatientAppointmentCard";
import { PatientAppointmentListSkeleton } from "@/components/dashboard/patient/PatientAppointmentSkeleton";
import { usePatientSession } from "@/components/dashboard/patient/PatientDashboardProvider";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";
import { StatCard, type StatCardProps } from "@/components/dashboard/shared/StatCard";
import { StatGridSkeleton } from "@/components/dashboard/shared/LoadingSkeletons";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/use-async-data";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { cn } from "@/lib/utils";
import { patientService } from "@/services/patient.service";
import type {
  PatientAppointmentStats,
  PatientDashboardData,
} from "@/types/patient";

type StatId = "total" | "upcoming" | "completed" | "cancelled";

type StatConfig = Omit<StatCardProps, "value" | "hint"> & {
  id: StatId;
  hint: (stats: PatientAppointmentStats) => string;
};

const statCards: StatConfig[] = [
  {
    id: "total",
    title: "Total Appointments",
    icon: CalendarDays,
    accent: "primary",
    hint: () => "All visits on record",
  },
  {
    id: "upcoming",
    title: "Upcoming",
    icon: CalendarClock,
    accent: "info",
    hint: (stats) =>
      `${stats.pending} pending · ${stats.confirmed} confirmed`,
  },
  {
    id: "completed",
    title: "Completed",
    icon: CheckCircle2,
    accent: "success",
    hint: () => "Finished consultations",
  },
  {
    id: "cancelled",
    title: "Cancelled",
    icon: XCircle,
    accent: "rose",
    hint: () => "Cancelled visits",
  },
];

function greetingForNow(): string {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function PatientDashboardPage() {
  const patient = usePatientSession();

  const loadDashboard = useCallback(
    () =>
      patientService
        .getDashboardStats(patient.id, patient.email)
        .then((response) => response.data),
    [patient.id, patient.email],
  );

  const { data, isLoading, error, reload, refresh } =
    useAsyncData<PatientDashboardData>(
      loadDashboard,
      "We couldn't load your dashboard right now.",
    );

  // Keep the recent appointments (payment + status) in sync with backend
  // changes such as a Stripe webhook confirming a payment.
  useAutoRefresh(refresh, { intervalMs: 15000 });

  const firstName = patient.name.trim().split(/\s+/)[0] || "there";
  const stats = data?.stats;
  const recentAppointments = data?.recentAppointments ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patient Dashboard"
        title={`${greetingForNow()}, ${firstName}`}
        description="Here's a snapshot of your appointments and payments with CareSync."
        actions={
          <>
            <Link
              href="/dashboard/patient/appointments"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              <CalendarCheck className="size-4" />
              My Appointments
            </Link>
            <Link
              href="/dashboard/patient/payments"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              <CreditCard className="size-4" />
              Payment History
            </Link>
          </>
        }
      />

      {isLoading ? (
        <DashboardLoading />
      ) : error ? (
        <ErrorState
          title="Couldn't load your dashboard"
          description={error}
          onRetry={reload}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map(({ id, hint, ...stat }) => (
              <StatCard
                key={id}
                {...stat}
                value={stats?.[id] ?? 0}
                hint={stats ? hint(stats) : undefined}
              />
            ))}
          </div>

          <section aria-labelledby="recent-appointments-heading" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <h2
                  id="recent-appointments-heading"
                  className="font-heading text-lg font-semibold tracking-tight text-foreground"
                >
                  Recent appointments
                </h2>
                <p className="text-sm text-muted-foreground">
                  Your latest bookings and their current status.
                </p>
              </div>
              <Link
                href="/dashboard/patient/appointments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-8",
                )}
              >
                View all appointments
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {recentAppointments.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No appointments yet"
                description="When you book a consultation, your recent appointments will show up here."
                action={
                  <Link
                    href="/find-specialists"
                    className={cn(buttonVariants({ size: "lg" }))}
                  >
                    Find a specialist
                    <ArrowRight className="size-4" />
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-3 xl:grid-cols-2">
                {recentAppointments.map((appointment) => (
                  <PatientAppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    compact
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading your dashboard"
      className="space-y-6"
    >
      <StatGridSkeleton />
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>
          <Skeleton className="h-8 w-40 rounded-lg" />
        </div>
        <PatientAppointmentListSkeleton count={3} compact />
      </div>
    </div>
  );
}
