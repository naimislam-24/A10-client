import Link from "next/link";
import { headers } from "next/headers";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  Clock,
  Lock,
} from "lucide-react";

import { PaymentResultCard } from "@/components/payment/PaymentResultCard";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { API_URL } from "@/lib/api-client";
import { stripe } from "@/lib/stripe";
import { cn } from "@/lib/utils";
import type { ApiEnvelope } from "@/types/api";
import type { PaymentVerifyData } from "@/types/payment";

// The shared dashboard shell reads `usePathname()` for the active sidebar
// item, so this session-specific route renders per request.
export const instant = false;

export const metadata = {
  title: "Payment Status",
};

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

/**
 * Payment success page.
 *
 * The `session_id` query parameter is never trusted on its own: this server
 * component re-retrieves the Checkout Session from Stripe, checks it is
 * complete + paid, and then asks the Express backend for the owner-scoped
 * payment/appointment record using the signed-in patient's JWT. Only then is
 * the result rendered.
 */

/** Exchanges the Better Auth session cookie for the CareSync API JWT. */
async function fetchApiJwt(
  cookieHeader: string | null,
  origin: string,
): Promise<string | null> {
  try {
    const response = await fetch(`${origin}/api/auth/token`, {
      headers: cookieHeader ? { cookie: cookieHeader } : {},
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { token?: string };

    return data.token ?? null;
  } catch {
    return null;
  }
}

function NoticeCard({
  icon,
  tone,
  title,
  description,
  actions,
}: {
  icon: React.ReactNode;
  tone: "amber" | "rose";
  title: string;
  description: string;
  actions: React.ReactNode;
}) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="items-center text-center">
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full",
            tone === "amber"
              ? "bg-amber-500/10 text-amber-600"
              : "bg-rose-500/10 text-rose-600",
          )}
        >
          {icon}
        </span>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription className="max-w-md">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        {actions}
      </CardContent>
    </Card>
  );
}

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const { session_id } = await searchParams;
  const headersList = await headers();
  const origin =
    headersList.get("origin") ??
    `http://${headersList.get("host") ?? "localhost:3000"}`;

  // ---- 1) Verify the payment with Stripe, server-side ------------------
  let checkoutSession: import("stripe").Stripe.Checkout.Session | null = null;

  if (!session_id) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <NoticeCard
          tone="amber"
          icon={<AlertCircle aria-hidden="true" className="size-7" />}
          title="Payment reference missing"
          description="This page needs the checkout reference Stripe sends back after a payment. Open the checkout again to retry."
          actions={
            <>
              <Link
                href="/dashboard/patient/appointments"
                className={cn(buttonVariants({ size: "lg" }), "justify-center")}
              >
                <CalendarCheck className="size-4" />
                My Appointments
              </Link>
              <Link
                href="/find-specialists"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "justify-center",
                )}
              >
                <ArrowLeft className="size-4" />
                Find Specialists
              </Link>
            </>
          }
        />
      </div>
    );
  }

  try {
    checkoutSession = await stripe.checkout.sessions.retrieve(session_id);
  } catch {
    checkoutSession = null;
  }

  if (!checkoutSession) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <NoticeCard
          tone="rose"
          icon={<AlertCircle aria-hidden="true" className="size-7" />}
          title="We couldn't verify this payment"
          description="Stripe did not recognise this checkout reference, so no payment status can be shown. If you completed a payment, it is safe — check My Appointments or contact support."
          actions={
            <>
              <Link
                href="/dashboard/patient/appointments"
                className={cn(buttonVariants({ size: "lg" }), "justify-center")}
              >
                <CalendarCheck className="size-4" />
                My Appointments
              </Link>
              <Link
                href="/dashboard/patient/payments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "justify-center",
                )}
              >
                Payment History
              </Link>
            </>
          }
        />
      </div>
    );
  }

  const stripePaid =
    checkoutSession.payment_status === "paid" ||
    checkoutSession.payment_status === "no_payment_required";

  if (checkoutSession.status !== "complete" || !stripePaid) {
    // Session still open (user came back early) or the payment did not go
    // through: never render a success state for it.
    const bookingId = checkoutSession.metadata?.bookingId || "";
    const doctorId = checkoutSession.metadata?.doctorId || "";

    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <NoticeCard
          tone="amber"
          icon={<Clock aria-hidden="true" className="size-7" />}
          title="Payment not completed"
          description={
            checkoutSession.status === "open"
              ? "You left the checkout before the payment finished, so no charge was made. Your slot can be paid for again or released."
              : "Stripe could not complete this payment, so no charge went through. You can try again or pick another slot."
          }
          actions={
            <>
              {bookingId && (
                <Link
                  href={`/dashboard/patient/payments/checkout/${bookingId}`}
                  className={cn(buttonVariants({ size: "lg" }), "justify-center")}
                >
                  Try Again
                </Link>
              )}
              <Link
                href={doctorId ? `/doctors/${doctorId}` : "/find-specialists"}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "justify-center",
                )}
              >
                <ArrowLeft className="size-4" />
                Return to Doctor Details
              </Link>
            </>
          }
        />
      </div>
    );
  }

  // ---- 2) Owner-scoped backend record (Better Auth JWT) ----------------
  const token = await fetchApiJwt(headersList.get("cookie"), origin);
  const bookingIdFromSession = checkoutSession.metadata?.bookingId || "";

  let verification: PaymentVerifyData | null = null;
  let backendError: string | null = null;

  if (!token) {
    backendError =
      "Your session has expired. Please sign in again to see this payment's status.";
  } else {
    try {
      const response = await fetch(`${API_URL}/api/payments/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId: session_id,
          ...(bookingIdFromSession ? { bookingId: bookingIdFromSession } : {}),
        }),
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => null)) as
        | ApiEnvelope<PaymentVerifyData>
        | null;

      if (response.ok && payload?.success && payload.data) {
        verification = payload.data;
      } else {
        backendError =
          payload?.message ||
          "We couldn't read this payment's booking record from CareSync.";
      }
    } catch {
      backendError =
        "We couldn't reach CareSync to verify this payment. Please try again.";
    }
  }

  if (!verification) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <NoticeCard
          tone="rose"
          icon={<Lock aria-hidden="true" className="size-7" />}
          title="Payment verified — record unavailable"
          description={`${backendError ?? "Your payment was verified with Stripe, but the booking record could not be loaded."} Your payment is safe; your appointment will appear once the record is available.`}
          actions={
            <>
              <Link
                href="/dashboard/patient/appointments"
                className={cn(buttonVariants({ size: "lg" }), "justify-center")}
              >
                <CalendarCheck className="size-4" />
                My Appointments
              </Link>
              <Link
                href="/dashboard/patient/payments"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "justify-center",
                )}
              >
                Payment History
              </Link>
            </>
          }
        />
      </div>
    );
  }

  // ---- 3) Verified result ---------------------------------------------
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <PaymentResultCard
        verification={verification}
        sessionId={session_id}
        paidAmount={(checkoutSession.amount_total ?? 0) / 100}
        paidCurrency={String(checkoutSession.currency || "bdt").toUpperCase()}
        stripePaid
      />
    </div>
  );
}
