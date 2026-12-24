import axios from "axios";

import { API_URL } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  PublicDoctorListData,
  PublicDoctorParams,
} from "@/types/doctor";

/** Public doctor directory API (read-only, no authentication required). */
export const doctorService = {
  getPublicDoctors: async (
    params: PublicDoctorParams = {},
  ): Promise<ApiEnvelope<PublicDoctorListData>> => {
    const query: Record<string, string> = {};

    if (params.department?.trim()) {
      query.department = params.department.trim();
    }

    if (params.search?.trim()) {
      query.search = params.search.trim();
    }

    if (params.verifiedOnly) {
      query.verifiedOnly = "true";
    }

    const { data } = await axios.get<ApiEnvelope<PublicDoctorListData>>(
      `${API_URL}/api/doctors/public`,
      { params: query },
    );

    return data;
  },
};
