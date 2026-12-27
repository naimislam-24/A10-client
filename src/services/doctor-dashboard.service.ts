import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type { DoctorDashboardData } from "@/types/doctor-dashboard";

/**
 * Doctor dashboard API. The backend derives the doctor from the Better Auth
 * JWT and only returns that doctor's own appointments, earnings and reviews.
 */
export const doctorDashboardService = {
  getDashboard: async (
    email: string,
  ): Promise<ApiEnvelope<DoctorDashboardData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<DoctorDashboardData>>(
        `${API_URL}/api/doctor/dashboard`,
        {
          ...config,
          params: { email },
        },
      ),
    ),
};
