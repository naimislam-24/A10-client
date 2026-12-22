"use client";

import { useCallback, useState } from "react";
import { ClipboardList, Search, ShieldCheck } from "lucide-react";

import { useAdminSession } from "@/components/dashboard/admin/AdminDashboardProvider";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";
import { DoctorDetailsDialog } from "@/components/dashboard/admin/DoctorDetailsDialog";
import DoctorRowActions from "@/components/dashboard/admin/DoctorRowActions";
import { VerificationBadge } from "@/components/dashboard/admin/DoctorStatusBadges";
import { useDoctorActions } from "@/components/dashboard/admin/use-doctor-actions";
import { ErrorState, PageHeader } from "@/components/dashboard/shared";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { TableSkeleton } from "@/components/dashboard/shared/LoadingSkeletons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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
import { formatDate, formatDateTime, initials } from "@/lib/admin-format";
import { adminService } from "@/services/admin.service";
import type { AdminDoctor, AdminDoctorListData } from "@/types/admin";

/**
 * Doctor verification queue: pending applications first (oldest first, so
 * review is fair), with search, a status filter for revisiting past
 * decisions, a full details view, and approve/reject actions.
 */
export default function AdminVerificationPage() {
  const admin = useAdminSession();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [detailsDoctor, setDetailsDoctor] = useState<AdminDoctor | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  // The pending endpoint already constrains the queue to pending
  // applications; switching the filter to "all"/"approved"/"rejected"
  // falls back to the general doctor list with the matching filter.
  const loadQueue = useCallback(() => {
    const params = {
      page,
      search: debouncedSearch,
      verificationStatus: statusFilter,
    };

    return (statusFilter === "pending"
      ? adminService.getPendingDoctors(params, admin.email)
      : adminService.getDoctors(params, admin.email)
    ).then((response) => response.data);
  }, [admin.email, page, debouncedSearch, statusFilter]);

  const { data, isLoading, error, reload } = useAsyncData<AdminDoctorListData>(
    loadQueue,
    "We couldn't load the verification queue right now.",
  );

  const actions = useDoctorActions(reload);

  const doctors = data?.doctors ?? [];
  const pendingCount = data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Doctor verification"
        description="Review applications, inspect submitted documents, and approve or reject with a stored reason."
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-sm font-medium text-amber-700 dark:text-amber-400">
            <ClipboardList className="size-4" />
            <span className="tabular-nums">
              {statusFilter === "pending"
                ? `${pendingCount} pending`
                : `${pendingCount} applications`}
            </span>
          </span>
        }
      />

      {/* Search + queue filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, specialty, or license…"
            aria-label="Search applications"
            className="h-9 pl-8"
          />
        </div>
        <NativeSelect
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          aria-label="Filter applications by status"
          className="w-full sm:w-52"
        >
          <NativeSelectOption value="pending">Pending review</NativeSelectOption>
          <NativeSelectOption value="all">All applications</NativeSelectOption>
          <NativeSelectOption value="approved">Approved</NativeSelectOption>
          <NativeSelectOption value="rejected">Rejected</NativeSelectOption>
        </NativeSelect>
      </div>

      {isLoading && !data && (
        <div role="status" aria-live="polite" aria-label="Loading applications">
          <TableSkeleton rows={5} columns={5} />
        </div>
      )}

      {error && !isLoading && (
        <ErrorState
          title="Couldn't load the queue"
          description={error}
          onRetry={reload}
        />
      )}

      {!error && data && doctors.length === 0 && (
        <EmptyState
          icon={statusFilter === "pending" ? ShieldCheck : ClipboardList}
          title={
            statusFilter === "pending"
              ? "The review queue is empty"
              : "No applications match this filter"
          }
          description={
            statusFilter === "pending"
              ? "Every doctor application has been reviewed. New sign-ups will appear here automatically."
              : "Try a different search term or switch the status filter."
          }
          action={
            statusFilter === "pending" ? undefined : (
              <button
                type="button"
                className="text-sm font-medium text-primary hover:underline"
                onClick={() => {
                  setStatusFilter("pending");
                  setSearch("");
                  setPage(1);
                }}
              >
                Back to pending queue
              </button>
            )
          }
        />
      )}

      {!error && data && doctors.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>License</TableHead>
                <TableHead>Applied</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Review</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {doctors.map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar size="sm">
                        <AvatarImage
                          src={doctor.image ?? undefined}
                          alt={doctor.name}
                        />
                        <AvatarFallback>{initials(doctor.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{doctor.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {doctor.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="block max-w-40 truncate">
                      {doctor.specialty || "—"}
                    </span>
                    <span className="block max-w-40 truncate text-xs text-muted-foreground">
                      {doctor.clinic || doctor.city || "No clinic"}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {doctor.licenseNumber || "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    <span title={formatDateTime(doctor.applicationDate)}>
                      {formatDate(doctor.applicationDate)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <VerificationBadge status={doctor.verificationStatus} />
                  </TableCell>
                  <TableCell>
                    <DoctorRowActions
                      doctor={doctor}
                      actions={actions}
                      onShowDetails={setDetailsDoctor}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <AdminPagination
            pagination={data.pagination}
            onPageChange={setPage}
            itemLabel="applications"
            disabled={isLoading}
          />
        </div>
      )}

      {actions.dialogs}

      <DoctorDetailsDialog
        doctor={detailsDoctor}
        open={detailsDoctor !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsDoctor(null);
        }}
      />
    </div>
  );
}
