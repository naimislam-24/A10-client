"use client";

import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaymentReceiptButtonProps {
  /** Receipts exist only for successful payments. */
  canDownload: boolean;
  isDownloading: boolean;
  disabled?: boolean;
  onDownload: () => void;
  className?: string;
}

export function PaymentReceiptButton({
  canDownload,
  isDownloading,
  disabled = false,
  onDownload,
  className,
}: PaymentReceiptButtonProps) {
  if (!canDownload) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled
        title="Receipts are available for successful payments only"
        className={cn("h-8 px-3 text-muted-foreground", className)}
      >
        <Download className="size-3.5" />
        Receipt unavailable
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onDownload}
      disabled={disabled || isDownloading}
      aria-busy={isDownloading}
      className={cn(
        "h-8 border-primary/30 px-3 text-primary hover:bg-primary/10 hover:text-primary",
        className,
      )}
    >
      {isDownloading ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Download className="size-3.5" />
      )}
      {isDownloading ? "Preparing…" : "Download Receipt"}
    </Button>
  );
}

export default PaymentReceiptButton;
