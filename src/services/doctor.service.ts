import axios from "axios";

import { API_URL } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  FeaturedDoctorListData,
  PublicDoctorDetailData,
  PublicDoctorListData,
  PublicDoctorParams,
  PublicDoctorSlotsData,
  PublicStatsData,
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

    if (params.city?.trim()) {
      query.city = params.city.trim();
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

  /** Real public profile plus written patient reviews for one specialist. */
  getPublicDoctor: async (
    doctorId: string,
  ): Promise<ApiEnvelope<PublicDoctorDetailData>> => {
    const { data } = await axios.get<ApiEnvelope<PublicDoctorDetailData>>(
      `${API_URL}/api/doctors/public/${encodeURIComponent(doctorId)}`,
    );

    return data;
  },

  /** Real bookable / booked consultation slots for one specialist. */
  getDoctorSlots: async (
    doctorId: string,
  ): Promise<ApiEnvelope<PublicDoctorSlotsData>> => {
    const { data } = await axios.get<ApiEnvelope<PublicDoctorSlotsData>>(
      `${API_URL}/api/doctors/public/${encodeURIComponent(doctorId)}/slots`,
    );

    return data;
  },

  /**
   * Approved specialists for the homepage (max 6). Rated doctors come first,
   * sorted by average patient rating and then by review count; unrated
   * doctors follow alphabetically with `rating: null`.
   */
  getFeaturedDoctors: async (): Promise<
    ApiEnvelope<FeaturedDoctorListData>
  > => {
    const { data } = await axios.get<ApiEnvelope<FeaturedDoctorListData>>(
      `${API_URL}/api/featured-doctors`,
    );

    return data;
  },

  /** Real platform aggregates used by the homepage banner trust metrics. */
  getPublicStats: async (): Promise<ApiEnvelope<PublicStatsData>> => {
    const { data } = await axios.get<ApiEnvelope<PublicStatsData>>(
      `${API_URL}/api/public/stats`,
    );

    return data;
  },
};
