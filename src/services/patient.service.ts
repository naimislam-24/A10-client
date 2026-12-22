import axios, { isAxiosError } from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  CancelAppointmentData,
  PatientAppointmentsData,
  PatientDashboardData,
  PatientTransactionsData,
} from "@/types/patient";

/**
 * Reads the JSON error message the API returned inside a blob response (used
 * by the PDF receipt endpoint, where error bodies arrive as a Blob).
 */
const readBlobErrorMessage = async (error: unknown): Promise<string | null> => {
  if (!isAxiosError(error)) return null;

  const data: unknown = error.response?.data;

  if (typeof Blob !== "undefined" && data instanceof Blob) {
    try {
      const parsed = JSON.parse(await data.text()) as { message?: string };
      return parsed.message ?? null;
    } catch {
      return null;
    }
  }

  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;
    return typeof message === "string" ? message : null;
  }

  return null;
};

/**
 * Patient dashboard API. The backend verifies the Better Auth JWT and checks
 * that every `patientId` / appointment / transaction belongs to that patient,
 * so the patient id sent here is only a locator, never the source of trust.
 */
export const patientService = {
  getAppointments: async (
    patientId: string,
    email: string,
  ): Promise<ApiEnvelope<PatientAppointmentsData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<PatientAppointmentsData>>(
        `${API_URL}/api/appointments/patient/${encodeURIComponent(patientId)}`,
        config,
      ),
    ),

  cancelAppointment: async (
    appointmentId: string,
    email: string,
  ): Promise<ApiEnvelope<CancelAppointmentData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<CancelAppointmentData>>(
        `${API_URL}/api/appointments/${encodeURIComponent(appointmentId)}/cancel`,
        {},
        config,
      ),
    ),

  getPayments: async (
    patientId: string,
    email: string,
  ): Promise<ApiEnvelope<PatientTransactionsData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<PatientTransactionsData>>(
        `${API_URL}/api/payments/patient/${encodeURIComponent(patientId)}`,
        config,
      ),
    ),

  getDashboardStats: async (
    patientId: string,
    email: string,
  ): Promise<ApiEnvelope<PatientDashboardData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<PatientDashboardData>>(
        `${API_URL}/api/dashboard/patient/${encodeURIComponent(patientId)}/stats`,
        config,
      ),
    ),

  /** Downloads the PDF receipt for a successful payment. */
  downloadReceipt: async (
    transactionId: string,
    email: string,
  ): Promise<Blob> => {
    try {
      return await withAuth(email, (config) =>
        axios.get<Blob>(
          `${API_URL}/api/payments/${encodeURIComponent(transactionId)}/receipt`,
          {
            ...config,
            responseType: "blob",
          },
        ),
      );
    } catch (error) {
      const message = await readBlobErrorMessage(error);

      if (message) throw new Error(message);

      throw error;
    }
  },
};
