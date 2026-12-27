import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  ProfileData,
  UpdateProfilePayload,
} from "@/types/profile";

/**
 * Profile settings API for the signed-in user. The backend resolves the
 * caller from the Better Auth JWT and only ever updates that user's record.
 */
export const profileService = {
  getProfile: async (email: string): Promise<ApiEnvelope<ProfileData>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<ProfileData>>(`${API_URL}/api/profile`, config),
    ),

  updateProfile: async (
    payload: UpdateProfilePayload,
    email: string,
  ): Promise<ApiEnvelope<ProfileData>> =>
    withAuth(email, (config) =>
      axios.patch<ApiEnvelope<ProfileData>>(
        `${API_URL}/api/profile`,
        payload,
        config,
      ),
    ),
};
