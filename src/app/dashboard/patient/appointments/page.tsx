"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import {
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  CreditCard,
  ListFilter,
  Loader2,
  type LucideIcon,
} from "lucide-react";

import { CancelAppointmentDialog } from "@/components/dashboard/patient/CancelAppointmentDialog";
import { PatientAppointmentCard } from "@/components/dashboard/patient/PatientAppointmentCard";
import { PatientAppointmentListSkeleton } from "@/components/dashboard/patient/PatientAppointmentSkeleton";
import { usePatientSession } from "@/components/dashboard/patient/PatientDashboardProvider";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAsyncData } from "@/hooks/use-async-data";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  computeAppointmentStats,
  filterAppointmentsByStatus,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { patientService } from "@/services/patient.service";
import type {
  AppointmentFilter,
  PatientAppointment,
  PatientAppointmentsData,
} from "@/types/patient";

interface FilterConfig {
  value: AppointmentFilter;
  label: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  showBrowseAction?: boolean;
}

const FILTERS: FilterConfig[] = [
  {
    value: "all",
    label: "All",
    icon: ListFilter,
    emptyTitle: "No appointments yet",
    emptyDescription:
      "Once you book a consultation, it will show up here with its date, doctor, and status.",
    showBrowseAction: true,
  },
  {
    value: "upcoming",
    label: "Upcoming",
    icon: CalendarClock,
    emptyTitle: "No upcoming appointments",
    emptyDescription:
      "You don't have any pending or confirmed visits scheduled right now.",
    showBrowseAction: true,
  },
  {
    value: "completed",
    label: "Completed",
    icon: CheckCircle2,
    emptyTitle: "No completed appointments",
    emptyDescription:
      "Consultations you have finished will appear here for your records.",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    icon: CalendarX2,
    emptyTitle: "No cancelled appointments",
    emptyDescription: "Appointments you cancel will be listed here.",
  },
];

export default function PatientAppointmentsPage() {
  const patient = usePatientSession();

  const [filter, setFilter] = useState<AppointmentFilter>("all");
  const [selectedAppointment, setSelectedAppointment] =
    useState<PatientAppointment | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  // Synchronous guard: state updates are async, so a fast double click could
  // otherwise send two cancel requests before the button disables.
  const cancellingRef = useRef(false);

  const loadAppointments = useCallback(
    () =>
      patientService
        .getAppointments(patient.id, patient.email)
        .then((response) => response.data),
    [patient.id, patient.email],
  );

  const { data, isLoading, isRefreshing, error, reload, refresh, setData } =
    useAsyncData<PatientAppointmentsData>(
      loadAppointments,
      "We couldn't load your appointments right now.",
    );

  // Payments are confirmed by the Stripe webhook in the background, so resync
  // from the backend on focus/visibility and while the page stays open. This
  // also picks up the result right after returning from Stripe Checkout.
  useAutoRefresh(refresh, { intervalMs: 15000 });

  const appointments = data?.appointments ?? [];
  // Recomputed from the list so counts stay in sync with optimistic updates.
  const stats = computeAppointmentStats(appointments);
  const counts: Record<AppointmentFilter, number> = {
    all: stats.total,
    upcoming: stats.upcoming,
    completed: stats.completed,
    cancelled: stats.cancelled,
  };
  const isCancelling = cancellingId !== null;

  const handleRequestCancel = (appointment: PatientAppointment) => {
    if (appointment.status !== "pending" || cancellingRef.current) return;

    setSelectedAppointment(appointment);
  };

  const handleDialogOpenChange = (open: boolean) => {
    // Keep the confirmation dialog open until the request settles.
    if (!open) {
      if (cancellingRef.current) return;
      setSelectedAppointment(null);
    }
  };

  const handleConfirmCancel = async () => {
    const target = selectedAppointment;

    if (!target || cancellingRef.current) return;

    if (target.status !== "pending") {
      setSelectedAppointment(null);
      return;
    }

    cancellingRef.current = true;
    setCancellingId(target.id);

    try {
      const response = await patientService.cancelAppointment(
        target.id,
        patient.email,
      );
      const updatedAppointment = response.data.appointment;

      setData((previous) => {
        if (!previous) return previous;

        const nextAppointments = previous.appointments.map((appointment) =>
          appointment.id === updatedAppointment.id
            ? updatedAppointment
            : appointment,
        );

        return {
          ...previous,
          appointments: nextAppointments,
          stats: computeAppointmentStats(nextAppointments),
          total: nextAppointments.length,
        };
      });

      setSelectedAppointment(null);
      toast.success("Appointment cancelled", {
        description: response.data.slotReleased
          ? "The appointment was cancelled and the reserved slot is available again."
          : "The appointment was cancelled successfully.",
      });
    } catch (cancelError) {
      setSelectedAppointment(null);
      toast.error("Couldn't cancel appointment", {
        description: getApiErrorMessage(
          cancelError,
          "Something went wrong while cancelling. Please try again.",
        ),
      });

      // Already cancelled / no longer exists on the server: refresh so the
      // list reflects the current status instead of staying out of date.
      const status = isAxiosError(cancelError)
        ? cancelError.response?.status
        : undefined;

      if (status === 404 || status === 409) {
        reload();
      }
    } finally {
      cancellingRef.current = false;
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patient Dashboard"
        title="My Appointments"
        description="Review every consultation you've booked, check its status, and cancel requests that are still pending."
        actions={
          <Link
            href="/dashboard/patient/payments"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            <CreditCard className="size-4" />
            Payment History
          </Link>
        }
      />

      {isLoading ? (
        <AppointmentsLoading />
      ) : error ? (
        <ErrorState
          title="Couldn't load your appointments"
          description={error}
          onRetry={reload}
        />
      ) : (
        <Tabs
          value={filter}
          onValueChange={(value) => setFilter(value as AppointmentFilter)}
          className="gap-0"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="-mx-1 min-w-0 overflow-x-auto px-1 pb-1">
              <TabsList
                className="h-9 w-max"
                aria-label="Filter appointments by status"
              >
                {FILTERS.map((tab) => {
                  const active = filter === tab.value;

                  return (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="gap-1.5 px-3"
                    >
                      {tab.label}
                      <span
                        className={cn(
                          "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
                          active
                            ? "bg-primary/10 text-primary"
                            : "bg-muted-foreground/10 text-muted-foreground",
                        )}
                      >
                        {counts[tab.value]}
                      </span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>
            {isRefreshing ? (
              <span
                role="status"
                className="flex shrink-0 items-center gap-1.5 pb-1 text-xs text-muted-foreground"
              >
                <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                Updating…
              </span>
            ) : null}
          </div>

          {FILTERS.map((tab) => {
            const filtered = filterAppointmentsByStatus(
              appointments,
              tab.value,
            );

            return (
              <TabsContent key={tab.value} value={tab.value} className="mt-4">
                {filtered.length === 0 ? (
                  <EmptyState
                    icon={tab.icon}
                    title={tab.emptyTitle}
                    description={tab.emptyDescription}
                    action={
                      tab.showBrowseAction ? (
                        <Link
                          href="/find-specialists"
                          className={cn(
                            buttonVariants({ variant: "outline", size: "lg" }),
                          )}
                        >
                          <CalendarCheck className="size-4" />
                          Find a specialist
                        </Link>
                      ) : undefined
                    }
                  />
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {filtered.map((appointment) => (
                      <PatientAppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        onCancel={handleRequestCancel}
                        isCancelling={cancellingId === appointment.id}
                        cancelDisabled={isCancelling}
                        payDisabled={isCancelling}
                        onReviewSubmitted={refresh}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      )}

      <CancelAppointmentDialog
        appointment={selectedAppointment}
        isCancelling={isCancelling}
        onOpenChange={handleDialogOpenChange}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}

function AppointmentsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading your appointments"
      className="space-y-4"
    >
      <div className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-lg" />
        ))}
      </div>
      <PatientAppointmentListSkeleton count={4} />
    </div>
  );
}
