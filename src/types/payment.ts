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
}

/** Payload of `POST /api/checkout_sessions` (Next.js route handler). */
export interface CheckoutSessionData {
  url: string;
  sessionId: string;
  bookingId: string;
  amount: number;
  currency: string;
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

/** Payload of `POST /api/payments/release`. */
export interface ReleasePaymentData {
  released: boolean;
  slotReleased: boolean;
  booking: BookingRecord;
}
