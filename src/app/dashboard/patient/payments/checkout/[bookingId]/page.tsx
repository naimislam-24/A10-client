import { Suspense } from "react";

import {
  BookingCheckoutLoading,
  BookingCheckoutView,
} from "@/components/dashboard/patient/BookingCheckoutView";

/**
 * Future payment step. The booking is created by `POST /api/bookings` as
 * `Pending` / `Unpaid`; this placeholder route only reads that real booking
 * (owner-scoped) so the summary is accurate before a gateway is connected.
 */

// The shared dashboard shell reads `usePathname()` for the active sidebar
// item, so this booking-specific route renders per request.
export const instant = false;

interface BookingCheckoutPageProps {
  params: Promise<{ bookingId: string }>;
}

export default async function BookingCheckoutPage({
  params,
}: BookingCheckoutPageProps) {
  const { bookingId } = await params;

  return (
    <Suspense fallback={<BookingCheckoutLoading />}>
      <BookingCheckoutView bookingId={bookingId} />
    </Suspense>
  );
}
