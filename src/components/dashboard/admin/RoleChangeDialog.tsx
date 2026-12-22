"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, UserCog } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AdminRole, AdminUser } from "@/types/admin";

interface RoleChangeDialogProps {
  user: AdminUser | null;
  /** Active administrator count from the user list — guards the last admin. */
  adminCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isBusy?: boolean;
  error?: string | null;
  onConfirm: (role: AdminRole) => void;
}

const ROLE_OPTIONS: { value: AdminRole; label: string }[] = [
  { value: "patient", label: "Patient" },
  { value: "doctor", label: "Doctor" },
  { value: "admin", label: "Administrator" },
];

/**
 * Role change with an explicit confirmation step. The backend rejects the
 * demotion of the last active administrator; that case is also surfaced here
 * so the admin sees why the action is blocked before sending it.
 */
export function RoleChangeDialog({
  user,
  adminCount,
  open,
  onOpenChange,
  isBusy = false,
  error,
  onConfirm,
}: RoleChangeDialogProps) {
  const [role, setRole] = useState<AdminRole>("patient");

  // Adopt the user's current role whenever the dialog re-opens (React's
  // recommended "adjust state during render" pattern instead of an effect).
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);

    if (open && user) setRole(user.role);
  }

  const currentRole = user?.role;
  const isLastAdmin =
    Boolean(user) &&
    currentRole === "admin" &&
    adminCount <= 1 &&
    role !== "admin";
  const unchanged = Boolean(user) && role === currentRole;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && isBusy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change user role</DialogTitle>
          <DialogDescription>
            {user
              ? `Update the workspace role for ${user.name} (${user.email}).`
              : "Update the workspace role for this user."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="role-change-select">New role</Label>
            <NativeSelect
              id="role-change-select"
              value={role}
              onChange={(event) =>
                setRole(event.target.value as AdminRole)
              }
              disabled={isBusy}
              className="w-full"
            >
              {ROLE_OPTIONS.map((option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>

          <Alert className="rounded-xl bg-muted/50 py-2">
            <ShieldCheck className="size-4" />
            <AlertDescription>
              Role changes apply immediately and are re-verified by the API on
              every request.
            </AlertDescription>
          </Alert>

          {isLastAdmin && (
            <Alert variant="destructive" className="rounded-xl py-2">
              <UserCog className="size-4" />
              <AlertDescription>
                This is the last active administrator, so its role cannot be
                changed. Promote another administrator first.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="rounded-xl py-2">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isBusy}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isBusy || unchanged || isLastAdmin}
            aria-busy={isBusy}
            onClick={() => onConfirm(role)}
          >
            {isBusy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <UserCog className="size-4" />
            )}
            {isBusy ? "Updating…" : "Confirm role change"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RoleChangeDialog;
