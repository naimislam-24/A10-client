import { CancelPaymentView } from "@/components/payment/CancelPaymentView";

// The shared dashboard shell reads `usePathname()` for the active sidebar
// item, so this session-specific route renders per request.
export const instant = false;

export const metadata = {
  title: "Payment Cancelled",
};

interface PaymentCancelPageProps {
  searchParams: Promise<{
    bookingId?: string;
    doctorId?: string;
    session_id?: string;
  }>;
}

/**
 * Stripe Checkout cancel page. The booking id arrives in the `cancel_url`
 * configured when the session was created; the view releases the pending
 * slot reservation through the owner-scoped backend endpoint (a confirmed or
 * already-paid booking is never touched).
 */
export default async function PaymentCancelPage({
  searchParams,
}: PaymentCancelPageProps) {
  const {
    bookingId = "",
    doctorId = "",
    session_id = "",
  } = await searchParams;

  return (
    <CancelPaymentView
      bookingId={bookingId}
      doctorId={doctorId}
      sessionId={session_id}
    />
  );
}
