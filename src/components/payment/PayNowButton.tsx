"use client";

import { useRef, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

interface PayNowButtonProps {
  /** The appointment/booking id created by `POST /api/bookings`. */
  bookingId: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Teal "Pay Now" button that starts a Stripe Checkout payment for a booking.
 *
 * The Next.js route handler (`/api/checkout_sessions`) verifies the session,
 * prices the payment from MongoDB and returns the hosted Checkout URL, which
 * the browser is redirected to. While a checkout is being prepared, further
 * clicks are ignored (ref-based double-click guard) and failures surface as
 * Sonner toasts with the server's specific reason.
 */
export function PayNowButton({
  bookingId,
  disabled,
  className,
}: PayNowButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const submittingRef = useRef(false);

  const handlePayNow = async () => {
    if (submittingRef.current || isRedirecting || disabled) return;

    if (!bookingId) {
      toast.error("Booking not found", {
        description: "Open your booking again and retry the payment.",
      });
      return;
    }

    submittingRef.current = true;
    setIsRedirecting(true);

    try {
      const response = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bookingId }),
      });

      const payload = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !payload?.url) {
        throw new Error(
          payload?.error ||
            "Could not start the secure checkout. Please try again.",
        );
      }

      toast.success("Opening secure checkout", {
        description: "You'll review and pay on Stripe's hosted page.",
      });

      // Full navigation to Stripe's hosted Checkout page.
      window.location.assign(payload.url);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while starting the payment.";

      toast.error("Couldn't start payment", { description: message });

      submittingRef.current = false;
      setIsRedirecting(false);
    }
  };

  return (
    <button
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
          <span>Pay Now</span>
        </>
      )}
    </button>
  );
}
