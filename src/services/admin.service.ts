import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  AdminDoctorData,
  AdminDoctorListData,
  AdminOverviewData,
  AdminTransactionListData,
  AdminAppointmentListData,
  AdminUserData,
  AdminUserListData,
  AdminRole,
  AppointmentListParams,
  DoctorListParams,
  TransactionListParams,
  UserListParams,
} from "@/types/admin";

/**
 * Admin dashboard API. Every request carries the Better Auth session JWT and
 * the backend re-reads the caller's role from MongoDB, so these methods only
 * send locators (ids, filters) — never a role as proof of access.
 */
export const adminService = {
  getOverview: async (email: string): Promise<ApiEnvelope<AdminOverviewData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminOverviewData>>(
        `${API_URL}/api/admin/overview`,
        config,
      ),
    ),

  getDoctors: async (
    params: DoctorListParams,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorListData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminDoctorListData>>(
        `${API_URL}/api/admin/doctors`,
        { ...config, params: cleanParams(params) },
      ),
    ),

  getPendingDoctors: async (
    params: DoctorListParams,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorListData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminDoctorListData>>(
        `${API_URL}/api/admin/doctors/pending`,
        { ...config, params: cleanParams(params) },
      ),
    ),

  getDoctor: async (
    id: string,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminDoctorData>>(
        `${API_URL}/api/admin/doctors/${encodeURIComponent(id)}`,
        config,
      ),
    ),

  approveDoctor: async (
    id: string,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<AdminDoctorData>>(
        `${API_URL}/api/admin/doctors/${encodeURIComponent(id)}/approve`,
        {},
        config,
      ),
    ),

  rejectDoctor: async (
    id: string,
    reason: string,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<AdminDoctorData>>(
        `${API_URL}/api/admin/doctors/${encodeURIComponent(id)}/reject`,
        { reason },
        config,
      ),
    ),

  setDoctorVerification: async (
    id: string,
    enabled: boolean,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<AdminDoctorData>>(
        `${API_URL}/api/admin/doctors/${encodeURIComponent(id)}/verification`,
        { enabled },
        config,
      ),
    ),

  setDoctorStatus: async (
    id: string,
    status: "active" | "suspended",
    reason: string,
    email: string,
  ): Promise<ApiEnvelope<AdminDoctorData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<AdminDoctorData>>(
        `${API_URL}/api/admin/doctors/${encodeURIComponent(id)}/status`,
        { status, reason },
        config,
      ),
    ),

  getUsers: async (
    params: UserListParams,
    email: string,
  ): Promise<ApiEnvelope<AdminUserListData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminUserListData>>(`${API_URL}/api/admin/users`, {
        ...config,
        params: cleanParams(params),
      }),
    ),

  updateUserRole: async (
    id: string,
    role: AdminRole,
    email: string,
  ): Promise<ApiEnvelope<AdminUserData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<AdminUserData>>(
        `${API_URL}/api/admin/users/${encodeURIComponent(id)}/role`,
        { role },
        config,
      ),
    ),

  getAppointments: async (
    params: AppointmentListParams,
    email: string,
  ): Promise<ApiEnvelope<AdminAppointmentListData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminAppointmentListData>>(
        `${API_URL}/api/admin/appointments`,
        { ...config, params: cleanParams(params) },
      ),
    ),

  getTransactions: async (
    params: TransactionListParams,
    email: string,
  ): Promise<ApiEnvelope<AdminTransactionListData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<AdminTransactionListData>>(
        `${API_URL}/api/admin/transactions`,
        { ...config, params: cleanParams(params) },
      ),
    ),
};

/** Drops empty values so the API sees only the filters that are in use. */
function cleanParams(
  params: object,
): Record<string, string | number> {
  const cleaned: Record<string, string | number> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;

    cleaned[key] = value as string | number;
  }

  return cleaned;
}
