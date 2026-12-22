"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Search, ShieldCheck, Users as UsersIcon } from "lucide-react";

import { useAdminSession } from "@/components/dashboard/admin/AdminDashboardProvider";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";
import RoleChangeDialog from "@/components/dashboard/admin/RoleChangeDialog";
import {
  AccountStatusBadge,
  RoleBadge,
  VerificationBadge,
} from "@/components/dashboard/admin/DoctorStatusBadges";
import { ErrorState, PageHeader } from "@/components/dashboard/shared";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { TableSkeleton } from "@/components/dashboard/shared/LoadingSkeletons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, initials } from "@/lib/admin-format";
import { adminService } from "@/services/admin.service";
import type {
  AdminRole,
  AdminUser,
  AdminUserListData,
} from "@/types/admin";

/**
 * User directory with role management. Role changes require an explicit
 * confirmation, the API blocks demoting the last active administrator, and
 * the list never exposes password, session, or token material.
 */
export default function AdminUsersPage() {
  const admin = useAdminSession();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState("");
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const loadUsers = useCallback(
    () =>
      adminService
        .getUsers(
          { page, search: debouncedSearch, role: roleFilter },
          admin.email,
        )
        .then((response) => response.data),
    [admin.email, page, debouncedSearch, roleFilter],
  );

  const { data, isLoading, error, reload } = useAsyncData<AdminUserListData>(
    loadUsers,
    "We couldn't load the user directory right now.",
  );

  const users = data?.users ?? [];
  const adminCount = data?.adminCount ?? 0;

  const submitRoleChange = async (role: AdminRole) => {
    if (!roleTarget) return;

    setIsUpdating(true);
    setDialogError(null);

    try {
      await adminService.updateUserRole(roleTarget.id, role, admin.email);

      setRoleTarget(null);
      toast.success("Role updated", {
        description: `${roleTarget.name} is now ${
          role === "admin" ? "an administrator" : `a ${role}`
        }.`,
      });
      reload();
    } catch (caught) {
      const message = getApiErrorMessage(
        caught,
        "The role could not be updated. Please try again.",
      );

      setDialogError(message);
      toast.error("Role not updated", { description: message });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="User management"
        description="Search every account, review roles, and change workspace access. Authentication details are never shown."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-border/70 bg-card px-3 py-1.5 text-sm text-muted-foreground">
              <UsersIcon className="size-4 text-sky-600 dark:text-sky-400" />
              <span className="tabular-nums">
                {data ? data.pagination.total : "—"} users
              </span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-sm font-medium text-violet-700 dark:text-violet-400">
              <ShieldCheck className="size-4" />
              <span className="tabular-nums">{adminCount} admins</span>
            </span>
          </div>
        }
      />

      {/* Search + role filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email…"
            aria-label="Search users"
            className="h-9 pl-8"
          />
        </div>
        <NativeSelect
          value={roleFilter}
          onChange={(event) => {
            setRoleFilter(event.target.value);
            setPage(1);
          }}
          aria-label="Filter users by role"
          className="w-full sm:w-48"
        >
          <NativeSelectOption value="">All roles</NativeSelectOption>
          <NativeSelectOption value="admin">Administrators</NativeSelectOption>
          <NativeSelectOption value="doctor">Doctors</NativeSelectOption>
          <NativeSelectOption value="patient">Patients</NativeSelectOption>
        </NativeSelect>
      </div>

      {isLoading && !data && (
        <div role="status" aria-live="polite" aria-label="Loading users">
          <TableSkeleton rows={6} columns={5} />
        </div>
      )}

      {error && !isLoading && (
        <ErrorState
          title="Couldn't load users"
          description={error}
          onRetry={reload}
        />
      )}

      {!error && data && users.length === 0 && (
        <EmptyState
          icon={UsersIcon}
          title="No users match these filters"
          description="Try a different search term or clear the role filter."
          action={
            <button
              type="button"
              className="text-sm font-medium text-primary hover:underline"
              onClick={() => {
                setSearch("");
                setRoleFilter("");
                setPage(1);
              }}
            >
              Clear filters
            </button>
          }
        />
      )}

      {!error && data && users.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar size="sm">
                        <AvatarImage
                          src={user.image ?? undefined}
                          alt={user.name}
                        />
                        <AvatarFallback>{initials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={user.role} />
                  </TableCell>
                  <TableCell>
                    <AccountStatusBadge status={user.accountStatus} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.role === "doctor" && user.verificationStatus ? (
                      <VerificationBadge status={user.verificationStatus} />
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isLoading || isUpdating}
                      onClick={() => {
                        setDialogError(null);
                        setRoleTarget(user);
                      }}
                    >
                      Change role
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <AdminPagination
            pagination={data.pagination}
            onPageChange={setPage}
            itemLabel="users"
            disabled={isLoading}
          />
        </div>
      )}

      <RoleChangeDialog
        user={roleTarget}
        adminCount={adminCount}
        open={roleTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isUpdating) {
            setRoleTarget(null);
            setDialogError(null);
          }
        }}
        isBusy={isUpdating}
        error={dialogError}
        onConfirm={(role) => {
          void submitRoleChange(role);
        }}
      />
    </div>
  );
}
