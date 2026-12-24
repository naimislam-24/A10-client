import axios from "axios";

import { API_URL } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type { DepartmentListData } from "@/types/department";

/** Public department directory API (read-only, no authentication required). */
export const departmentService = {
  getDepartments: async (): Promise<ApiEnvelope<DepartmentListData>> => {
    const { data } = await axios.get<ApiEnvelope<DepartmentListData>>(
      `${API_URL}/api/departments`,
    );

    return data;
  },
};
