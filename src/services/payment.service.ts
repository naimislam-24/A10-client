import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type { PaymentVerifyData, ReleasePaymentData } from "@/types/payment";

/**
 * Stripe Checkout payment API.
 *
 * Checkout Sessions are created by the Next.js route handler
 * (`/api/checkout-session`); these calls talk to the Express payment
 * endpoints with the patient's Better Auth JWT, so every operation is
 * owner-scoped server-side.
 */
export const paymentService = {
  /** Owner-scoped payment + appointment status (used by the success page). */
  verifyPayment: async (
    payload: { sessionId?: string; bookingId?: string },
    email: string,
  ): Promise<ApiEnvelope<PaymentVerifyData>> =>
    withAuth(email, (config) =>
      axios.post<ApiEnvelope<PaymentVerifyData>>(
        `${API_URL}/api/payments/verify`,
        payload,
        config,
      ),
    ),

  /** Releases the pending slot reservation of an unpaid booking. Runs through
   * the Next.js route so the abandoned Stripe Checkout Session is expired too. */
  releasePayment: async (
    bookingId: string,
    sessionId?: string,
  ): Promise<ApiEnvelope<ReleasePaymentData>> => {
    const { data } = await axios.post<ApiEnvelope<ReleasePaymentData>>(
      "/api/payments/release",
      sessionId ? { bookingId, sessionId } : { bookingId },
      { withCredentials: true },
    );

    return data;
  },
};
