"use client";

import { useRef, useState } from "react";
import type { Ref } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

/** Identifiers for the booking/slot a Pay Now click should pay for. */
export interface PayNowTarget {
  bookingId?: string;
  slotId?: string | null;
}

interface PayNowButtonProps {
  /**
   * Existing pending booking id. Used as a fallback only when no slot id is
   * available; the checkout API normally receives the slot id alone.
   */
  bookingId?: string;
  /** Consultation slot id — server prices the payment from MongoDB. */
  slotId?: string | null;
  /**
   * Optional step run on click before starting Stripe Checkout (for example,
   * creating the pending booking from the doctor-details form). Return the
   * target to check out, or `null` to abort after showing your own message.
   */
  prepareCheckout?: () => Promise<PayNowTarget | null>;
  /**
   * Called when `prepareCheckout` produced a booking but the checkout session
   * could not be started, so the caller can send the patient to the booking's
   * payment page to retry with the slot already reserved.
   */
  onCheckoutError?: (booking: PayNowTarget & { bookingId: string }) => void;
  /** Notifies the caller while a click is being processed (disable fields etc.). */
  onBusyChange?: (busy: boolean) => void;
  disabled?: boolean;
  className?: string;
  label?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Teal "Pay Now" button that starts a Stripe Checkout payment for a booking.
 *
 * The Next.js route handler (`/api/checkout-session`) verifies the Better Auth
 * session, asks the backend to price the payment from MongoDB and returns the
 * hosted Checkout URL, which the browser is redirected to. While a checkout is
 * being prepared, further clicks are ignored (ref-based double-click guard)
 * and failures surface as Sonner toasts with the server's specific reason.
 */
export function PayNowButton({
  bookingId,
  slotId,
  prepareCheckout,
  onCheckoutError,
  onBusyChange,
  disabled,
  className,
  label = "Pay Now",
  ref,
}: PayNowButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submittingRef = useRef(false);

  const resetLoading = () => {
    submittingRef.current = false;
    setIsRedirecting(false);
    onBusyChange?.(false);
  };

  const handlePayNow = async () => {
    if (submittingRef.current || isRedirecting || disabled) return;

    submittingRef.current = true;
    setIsRedirecting(true);
    onBusyChange?.(true);

    let createdBooking: (PayNowTarget & { bookingId: string }) | null = null;

    try {
      let target: PayNowTarget = { bookingId, slotId };

      if (prepareCheckout) {
        const prepared = await prepareCheckout();

        if (!prepared) {
          resetLoading();
          return;
        }

        target = prepared;

        if (prepared.bookingId) {
          createdBooking = { ...prepared, bookingId: prepared.bookingId };
        }
      }

      // The slot id alone is preferred: the checkout route resolves the
      // patient's pending booking and loads the fee from MongoDB. The booking
      // id is only a fallback for a legacy pending booking without a slot id.
      const requestBody = target.slotId
        ? { slotId: target.slotId }
        : target.bookingId
          ? { bookingId: target.bookingId }
          : null;

      if (!requestBody) {
        toast.error("Consultation slot not found", {
          description: "Select an available slot and try Pay Now again.",
        });
        resetLoading();
        return;
      }

      const response = await fetch("/api/checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(requestBody),
      });

      const payload = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
        code?: string;
      } | null;

      if (!response.ok || !payload?.url) {
        // The Checkout Session for this booking was already paid (e.g. the
        // webhook has not reached the page yet). The backend was asked to
        // settle it, so reload to show the confirmed/paid state instead of
        // offering payment again.
        if (payload?.code === "ALREADY_PAID") {
          toast.info("Payment already received", {
            description:
              payload.error ||
              "This booking is already paid. Updating its status…",
          });
          resetLoading();
          window.setTimeout(() => window.location.reload(), 1200);
          return;
        }

        throw new Error(
          payload?.error ||
            "Could not start the secure checkout. Please try again.",
        );
      }

      toast.success("Opening secure checkout", {
        description: "You'll review and pay on Stripe's hosted page.",
      });

      // Full navigation to Stripe's hosted Checkout page. Loading stays on so
      // the button cannot be clicked again while the browser navigates.
      window.location.assign(payload.url);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while starting the payment.";

      toast.error("Couldn't start payment", { description: message });

      if (createdBooking) {
        onCheckoutError?.(createdBooking);
      }

      resetLoading();
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        void handlePayNow();
      }}
      disabled={disabled || isRedirecting}
      aria-busy={isRedirecting}
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,118,110,0.8)] transition-colors hover:bg-[#0B5F58] focus-visible:ring-3 focus-visible:ring-[#0F766E]/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {isRedirecting ? (
        <>
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          <span className="truncate">Preparing secure checkout…</span>
        </>
      ) : (
        <>
          <CreditCard aria-hidden="true" className="size-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
