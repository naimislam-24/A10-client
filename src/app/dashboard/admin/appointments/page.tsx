"use client";

import { useCallback, useState } from "react";
import {
  CalendarDays,
  Eye,
  Search,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { useAdminSession } from "@/components/dashboard/admin/AdminDashboardProvider";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";
import { ErrorState, PageHeader } from "@/components/dashboard/shared";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { TableSkeleton } from "@/components/dashboard/shared/LoadingSkeletons";
import {
  AppointmentStatusBadge,
} from "@/components/dashboard/shared/StatusBadges";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAsyncData } from "@/hooks/use-async-data";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  formatCurrency,
  formatDate,
  formatTime,
  initials,
} from "@/lib/admin-format";
import { adminService } from "@/services/admin.service";
import type {
  AdminAppointmentCounts,
  AdminAppointmentListData,
  AdminAppointmentStatus,
} from "@/types/admin";
import type { PatientAppointment } from "@/types/patient";

type StatusFilter = "" | AdminAppointmentStatus;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const EMPTY_COUNTS: AdminAppointmentCounts = {
  all: 0,
  pending: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
};

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium break-words">{value || "—"}</p>
    </div>
  );
}

/**
 * Payment chip for the normalized statuses the API returns
 * (`success`, `pending`, `failed`, `refunded`, …). Unknown values fall back
 * to a neutral chip instead of an unstyled one.
 */
function PaymentChip({ status }: { status: string }) {
  const styles: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
    pending: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
    failed: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
    refunded: "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
        styles[status] ??
        "bg-muted text-muted-foreground ring-border"
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

/**
 * Platform-wide appointment listing: status chips backed by live counts,
 * free-text search, an appointment date range, and a read-only detail view.
 */
export default function AdminAppointmentsPage() {
  const admin = useAdminSession();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [details, setDetails] = useState<PatientAppointment | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const loadAppointments = useCallback(
    () =>
      adminService
        .getAppointments(
          {
            page,
            search: debouncedSearch,
            status: statusFilter,
            from,
            to,
          },
          admin.email,
        )
        .then((response) => response.data),
    [admin.email, page, debouncedSearch, statusFilter, from, to],
  );

  const { data, isLoading, error, reload } =
    useAsyncData<AdminAppointmentListData>(
      loadAppointments,
      "We couldn't load the appointments right now.",
    );

  const appointments = data?.appointments ?? [];
  const counts = data?.counts ?? EMPTY_COUNTS;

  const hasFilters =
    Boolean(debouncedSearch) || Boolean(statusFilter) || Boolean(from) || Boolean(to);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Appointments"
        description="Every consultation on the platform with its status, participants, and payment state."
      />

      {/* Status chips */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;
          const count =
            filter.value === "" ? counts.all : counts[filter.value];

          return (
            <button
              key={filter.value || "all"}
              type="button"
              onClick={() => {
                setStatusFilter(filter.value);
                setPage(1);
              }}
              aria-pressed={active}
              className={
                active
                  ? "inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors"
                  : "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              }
            >
              {filter.label}
              <span
                className={
                  active
                    ? "rounded-full bg-primary-foreground/20 px-1.5 text-xs tabular-nums"
                    : "rounded-full bg-muted px-1.5 text-xs tabular-nums"
                }
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + date range */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by patient, doctor, department, or clinic…"
            aria-label="Search appointments"
            className="h-9 pl-8"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            From
            <Input
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
              aria-label="Appointments from date"
              className="h-9 w-40"
            />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            To
            <Input
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
              aria-label="Appointments to date"
              className="h-9 w-40"
            />
          </label>
          {hasFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {isLoading && !data && (
        <div role="status" aria-live="polite" aria-label="Loading appointments">
          <TableSkeleton rows={6} columns={6} />
        </div>
      )}

      {error && !isLoading && (
        <ErrorState
          title="Couldn't load appointments"
          description={error}
          onRetry={reload}
        />
      )}

      {!error && data && appointments.length === 0 && (
        <EmptyState
          icon={CalendarDays}
          title={
            hasFilters
              ? "No appointments match these filters"
              : "No appointments yet"
          }
          description={
            hasFilters
              ? "Try a different search term, status, or date range."
              : "Booked consultations will appear here as soon as patients start scheduling visits."
          }
          action={
            hasFilters ? (
              <button
                type="button"
                className="text-sm font-medium text-primary hover:underline"
                onClick={clearFilters}
              >
                Clear all filters
              </button>
            ) : undefined
          }
        />
      )}

      {!error && data && appointments.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-3">
                  Appointment
                </TableHead>
                <TableHead className="px-3">
                  Doctor
                </TableHead>
                <TableHead className="px-3">
                  Date &amp; time
                </TableHead>
                <TableHead className="px-3">
                  Mode
                </TableHead>
                <TableHead className="px-3">
                  Fee
                </TableHead>
                <TableHead className="px-3">
                  Status
                </TableHead>
                <TableHead className="px-3">
                  Payment
                </TableHead>
                <TableHead className="px-3 text-right">
                  Details
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell className="p-3 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <Avatar size="sm">
                        <AvatarImage
                          src={appointment.doctorImage ?? undefined}
                          alt={appointment.doctorName}
                        />
                        <AvatarFallback>
                          {initials(appointment.patientName || "Patient")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {appointment.patientName || "Unknown patient"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {appointment.department || "General"}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap">
                    <span className="block max-w-40 truncate">
                      {appointment.doctorName}
                    </span>
                    <span className="block max-w-40 truncate text-xs text-muted-foreground">
                      {appointment.clinicName || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap text-muted-foreground">
                    <span className="block text-foreground">
                      {formatDate(appointment.date)}
                    </span>
                    <span className="block text-xs">
                      {formatTime(appointment.startTime)}
                      {appointment.endTime
                        ? ` – ${formatTime(appointment.endTime)}`
                        : ""}
                    </span>
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap text-muted-foreground">
                    {appointment.mode}
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap tabular-nums">
                    {formatCurrency(appointment.fee, appointment.currency)}
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap">
                    <AppointmentStatusBadge status={appointment.status} />
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap">
                    {appointment.paymentStatus ? (
                      <PaymentChip status={appointment.paymentStatus} />
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        —
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="p-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label={`View appointment ${appointment.id}`}
                      title="View details"
                      onClick={() => setDetails(appointment)}
                    >
                      <Eye className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              </TableBody>
            </Table>

          <AdminPagination
            pagination={data.pagination}
            onPageChange={setPage}
            itemLabel="appointments"
            disabled={isLoading}
          />
        </div>
      )}

      {/* Read-only appointment detail */}
      <Dialog
        open={details !== null}
        onOpenChange={(open) => {
          if (!open) setDetails(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Appointment details</DialogTitle>
            <DialogDescription>
              Read-only record of this consultation.
            </DialogDescription>
          </DialogHeader>

          {details && (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <Avatar className="size-12">
                  <AvatarImage
                    src={details.doctorImage ?? undefined}
                    alt={details.doctorName}
                  />
                  <AvatarFallback>{initials(details.doctorName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                    <Stethoscope className="size-3.5 shrink-0 text-primary" />
                    {details.doctorName}
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <UserRound className="size-3 shrink-0" />
                    {details.patientName || "Unknown patient"}
                  </p>
                </div>
                <AppointmentStatusBadge status={details.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/70 bg-muted/30 p-3 sm:grid-cols-3">
                <DetailRow label="Date" value={formatDate(details.date)} />
                <DetailRow
                  label="Start"
                  value={formatTime(details.startTime)}
                />
                <DetailRow label="End" value={formatTime(details.endTime)} />
                <DetailRow
                  label="Fee"
                  value={formatCurrency(details.fee, details.currency)}
                />
                <DetailRow label="Mode" value={details.mode} />
                <DetailRow
                  label="Payment"
                  value={
                    details.paymentStatus
                      ? details.paymentStatus.replace(/_/g, " ")
                      : "—"
                  }
                />
                <DetailRow label="Department" value={details.department} />
                <DetailRow label="Clinic" value={details.clinicName} />
                <DetailRow label="Booked on" value={formatDate(details.createdAt)} />
              </div>

              {details.status === "cancelled" && details.cancelledAt && (
                <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
                  This appointment was cancelled on{" "}
                  {formatDate(details.cancelledAt)}.
                </p>
              )}

              <div className="flex justify-end">
                <span className="rounded-lg border border-border/70 px-2 py-1 text-[11px] text-muted-foreground">
                  ID {details.id}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
