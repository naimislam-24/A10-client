"use client";

import { useState } from "react";
import { Loader2, MessageSquareText, ShieldAlert } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  /** Label above the reason field, e.g. "Rejection reason". */
  label: string;
  placeholder?: string;
  confirmLabel: string;
  destructive?: boolean;
  isBusy?: boolean;
  /** Validation / API error shown under the field. */
  error?: string | null;
  onConfirm: (reason: string) => void;
}

const MIN_REASON_LENGTH = 5;

/**
 * Dialog that collects a required written reason from the admin. Used for
 * rejecting an application and for suspending a doctor — the backend rejects
 * both without a reason, so this field stays mandatory here too.
 */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  placeholder = "Describe the reason…",
  confirmLabel,
  destructive = false,
  isBusy = false,
  error,
  onConfirm,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  // Reset the field whenever the dialog re-opens (React's recommended
  // "adjust state during render" pattern instead of an effect).
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);

    if (open) {
      setReason("");
      setTouched(false);
    }
  }

  const trimmed = reason.trim();
  const tooShort = trimmed.length < MIN_REASON_LENGTH;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Keep the dialog open while the request is in flight.
        if (!next && isBusy) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="reason-dialog-field">{label}</Label>
          <Textarea
            id="reason-dialog-field"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            onBlur={() => setTouched(true)}
            placeholder={placeholder}
            rows={4}
            disabled={isBusy}
            aria-invalid={touched && tooShort ? true : undefined}
            className={cn(
              touched && tooShort && "border-destructive focus-visible:border-destructive",
            )}
          />
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs text-destructive">
              {(touched && tooShort && "Please enter at least 5 characters.") ||
                error ||
                ""}
            </p>
            <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {trimmed.length} characters
            </p>
          </div>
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
            variant={destructive ? "destructive" : "default"}
            disabled={isBusy || tooShort}
            aria-busy={isBusy}
            onClick={() => {
              setTouched(true);
              if (tooShort) return;
              onConfirm(trimmed);
            }}
          >
            {isBusy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : destructive ? (
              <ShieldAlert className="size-4" />
            ) : (
              <MessageSquareText className="size-4" />
            )}
            {isBusy ? "Working…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default ReasonDialog;
