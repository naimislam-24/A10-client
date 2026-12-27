import type { BookingRecord } from "@/types/booking";

/** Payload of `POST /api/payments/checkout` (server-priced checkout intent). */
export interface CheckoutIntentData {
  transactionId: string;
  transactionPublicId: string;
  bookingId: string;
  appointmentId: string;
  slotId: string | null;
  doctorId: string;
  patientId: string;
  doctorName: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: string;
  /** Consultation fee in major units, read from MongoDB — never from a client. */
  amount: number;
  currency: string;
  paymentStatus: string;
  /** Existing Checkout Session on the payment record, if a retry is underway. */
  stripeSessionId?: string | null;
}

/** Payload of `POST /api/checkout-session` (Next.js route handler). */
export interface CheckoutSessionData {
  url: string;
  sessionId: string;
  bookingId: string;
  amount: number;
  currency: string;
  /** False when the session id could not be persisted (webhook still matches metadata). */
  sessionAttached?: boolean;
}

/** Payload of `POST /api/payments/verify`. */
export interface PaymentVerifyData {
  /** `pending` | `paid` | `failed` | `expired` | `cancelled` */
  paymentStatus: string;
  /** `pending` | `confirmed` | `completed` | `cancelled` */
  appointmentStatus: string;
  amount: number;
  currency: string;
  paidAt: string | null;
  stripeSessionId: string | null;
  transactionId: string;
  bookingId: string;
  booking: BookingRecord;
}

/** Payload of `POST /api/payments/release` (Next.js route handler). */
export interface ReleasePaymentData {
  released: boolean;
  slotReleased: boolean;
  /** Cancelled attempt's Stripe Checkout Session, if one was stored. */
  stripeSessionId?: string | null;
  /** True when the abandoned Stripe Checkout Session was expired server-side. */
  sessionExpired?: boolean;
  booking: BookingRecord;
}
