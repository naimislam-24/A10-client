import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  BookingData,
  CreateBookingData,
  CreateBookingPayload,
  DoctorBookingsData,
} from "@/types/booking";

/**
 * Consultation booking API.
 *
 * Patients create bookings and read their own booking summary (used by the
 * payment placeholder page); doctors only ever read booking requests scoped
 * to their own verified JWT identity. The backend derives patient/doctor
 * identity from the Better Auth token, never from a request body field.
 */
export const bookingService = {
  createBooking: async (
    payload: CreateBookingPayload,
    email: string,
  ): Promise<ApiEnvelope<CreateBookingData>> =>
    withAuth(email, (config) =>
      axios.post<ApiEnvelope<CreateBookingData>>(
        `${API_URL}/api/bookings`,
        payload,
        config,
      ),
    ),

  /** Owning patient's booking summary for the future payment page. */
  getBooking: async (
    bookingId: string,
    email: string,
  ): Promise<ApiEnvelope<BookingData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<BookingData>>(
        `${API_URL}/api/bookings/${encodeURIComponent(bookingId)}`,
        config,
      ),
    ),

  /** Signed-in doctor's own booking requests. */
  getDoctorBookings: async (
    email: string,
  ): Promise<ApiEnvelope<DoctorBookingsData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<DoctorBookingsData>>(
        `${API_URL}/api/doctor/bookings`,
        {
          ...config,
          params: { email },
        },
      ),
    ),

  /** Signed-in doctor's single booking request. */
  getDoctorBooking: async (
    bookingId: string,
    email: string,
  ): Promise<ApiEnvelope<BookingData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<BookingData>>(
        `${API_URL}/api/doctor/bookings/${encodeURIComponent(bookingId)}`,
        {
          ...config,
          params: { email },
        },
      ),
    ),
};
