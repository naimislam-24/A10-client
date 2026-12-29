import axios from "axios";

import { API_URL, withAuth } from "@/lib/api-client";
import type { ApiEnvelope } from "@/types/api";
import type {
  DoctorReviewsData,
  ReviewEligibility,
  SubmitReviewData,
  SubmitReviewInput,
} from "@/types/review";

/**
 * Patient review API. The patient id and the reviewed doctor are never sent by
 * the client: the backend resolves them from the appointment referenced by
 * `appointmentId` after verifying the Better Auth JWT, so the payload here is
 * only a locator plus the rating/comment the patient typed.
 */
export const reviewService = {
  /** Whether this appointment can be reviewed right now (and any prior review). */
  getEligibility: (
    appointmentId: string,
    email: string,
  ): Promise<ApiEnvelope<ReviewEligibility>> =>
    withAuth(email, (config) =>
      axios.get<ApiEnvelope<ReviewEligibility>>(
        `${API_URL}/api/reviews/eligibility/${encodeURIComponent(appointmentId)}`,
        config,
      ),
    ),

  /** Submits one review for a completed, paid consultation. */
  submit: (
    input: SubmitReviewInput,
    email: string,
  ): Promise<ApiEnvelope<SubmitReviewData>> =>
    withAuth(email, (config) =>
      axios.post<ApiEnvelope<SubmitReviewData>>(`${API_URL}/api/reviews`, input, config),
    ),

  /** Public list of a doctor's reviews plus the live rating summary. */
  getDoctorReviews: (
    doctorId: string,
  ): Promise<ApiEnvelope<DoctorReviewsData>> =>
    axios
      .get<ApiEnvelope<DoctorReviewsData>>(
        `${API_URL}/api/reviews/doctor/${encodeURIComponent(doctorId)}`,
      )
      .then((response) => response.data),
};
