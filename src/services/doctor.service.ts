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

    const location = params.location?.trim() || params.city?.trim();

    if (location) {
      query.location = location;
    }

    if (
      typeof params.minFee === "number" &&
      Number.isFinite(params.minFee) &&
      params.minFee >= 0
    ) {
      query.minFee = String(params.minFee);
    }

    if (
      typeof params.maxFee === "number" &&
      Number.isFinite(params.maxFee) &&
      params.maxFee >= 0
    ) {
      query.maxFee = String(params.maxFee);
    }

    if (params.sort) {
      query.sort = params.sort;
    }

    if (typeof params.page === "number" && params.page > 1) {
      query.page = String(Math.floor(params.page));
    }

    if (typeof params.limit === "number" && params.limit > 0) {
      query.limit = String(Math.floor(params.limit));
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
   * Top-rated approved, verified doctors for the homepage (max 6). Uses the
   * live `reviews` aggregation: average rating descending, total review count
   * as the tie-breaker, and only doctors with at least one real review.
   */
  getFeaturedDoctors: async (): Promise<
    ApiEnvelope<FeaturedDoctorListData>
  > => {
    const { data } = await axios.get<ApiEnvelope<FeaturedDoctorListData>>(
      `${API_URL}/api/reviews/top-rated`,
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
