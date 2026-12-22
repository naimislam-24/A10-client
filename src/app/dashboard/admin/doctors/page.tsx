"use client";

import { useCallback, useState } from "react";
import {
  BadgeCheck,
  Search,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { useAdminSession } from "@/components/dashboard/admin/AdminDashboardProvider";
import { DoctorDetailsDialog } from "@/components/dashboard/admin/DoctorDetailsDialog";
import DoctorRowActions from "@/components/dashboard/admin/DoctorRowActions";
import {
  AccountStatusBadge,
  VerificationBadge,
} from "@/components/dashboard/admin/DoctorStatusBadges";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";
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
import { formatDate, initials } from "@/lib/admin-format";
import { adminService } from "@/services/admin.service";
import type {
  AdminDoctor,
  AdminDoctorListData,
} from "@/types/admin";

/**
 * Doctor management: searchable, filterable directory of every doctor
 * account with review, badge, and account-status actions.
 */
export default function AdminDoctorsPage() {
  const admin = useAdminSession();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [verificationFilter, setVerificationFilter] = useState("");
  const [accountFilter, setAccountFilter] = useState("");
  const [detailsDoctor, setDetailsDoctor] = useState<AdminDoctor | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const loadDoctors = useCallback(
    () =>
      adminService
        .getDoctors(
          {
            page,
            search: debouncedSearch,
            verificationStatus: verificationFilter,
            accountStatus: accountFilter,
          },
          admin.email,
        )
        .then((response) => response.data),
    [admin.email, page, debouncedSearch, verificationFilter, accountFilter],
  );

  const { data, isLoading, error, reload } = useAsyncData<AdminDoctorListData>(
    loadDoctors,
    "We couldn't load the doctor directory right now.",
  );

  const actions = useDoctorActions(reload);

  const doctors = data?.doctors ?? [];

  const resetPageAndReload = (update: () => void) => {
    update();
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Doctor management"
        description="Every doctor account on the platform with verification, badge, and account-status controls."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              <span className="tabular-nums">
                {data ? data.pagination.total : "—"} doctors
              </span>
            </div>
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              const value = event.target.value;
              setSearch(value);
              setPage(1);
            }}
            placeholder="Search by name, email, specialty, clinic, or license…"
            aria-label="Search doctors"
            className="h-9 pl-8"
          />
        </div>
        <NativeSelect
          value={verificationFilter}
          onChange={(event) =>
            resetPageAndReload(() => setVerificationFilter(event.target.value))
          }
          aria-label="Filter by verification status"
          className="w-full sm:w-48"
        >
          <NativeSelectOption value="">All verification</NativeSelectOption>
          <NativeSelectOption value="pending">Pending review</NativeSelectOption>
          <NativeSelectOption value="approved">Verified</NativeSelectOption>
          <NativeSelectOption value="rejected">Rejected</NativeSelectOption>
        </NativeSelect>
        <NativeSelect
          value={accountFilter}
          onChange={(event) =>
            resetPageAndReload(() => setAccountFilter(event.target.value))
          }
          aria-label="Filter by account status"
          className="w-full sm:w-44"
        >
          <NativeSelectOption value="">All accounts</NativeSelectOption>
          <NativeSelectOption value="active">Active</NativeSelectOption>
          <NativeSelectOption value="suspended">Suspended</NativeSelectOption>
        </NativeSelect>
      </div>

      {isLoading && !data && (
        <div role="status" aria-live="polite" aria-label="Loading doctors">
          <TableSkeleton rows={6} columns={5} />
        </div>
      )}

      {error && !isLoading && (
        <ErrorState
          title="Couldn't load doctors"
          description={error}
          onRetry={reload}
        />
      )}

      {!error && data && doctors.length === 0 && (
        <EmptyState
          icon={Stethoscope}
          title="No doctors match these filters"
          description="Try a different search term or clear the verification and account filters."
          action={
            <button
              type="button"
              className="text-sm font-medium text-primary hover:underline"
              onClick={() => {
                setSearch("");
                setVerificationFilter("");
                setAccountFilter("");
                setPage(1);
              }}
            >
              Clear all filters
            </button>
          }
        />
      )}

      {!error && data && doctors.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Doctor</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>License</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <VerificationBadge status={doctor.verificationStatus} />
                      {doctor.verifiedSpecialist && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                          <BadgeCheck className="size-3" />
                          Verified specialist
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <AccountStatusBadge status={doctor.accountStatus} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(doctor.applicationDate)}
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
            itemLabel="doctors"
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
