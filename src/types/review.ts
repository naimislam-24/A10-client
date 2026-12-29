/** Server-side summary of a doctor's reviews, computed from the `reviews` collection. */
export interface ReviewStats {
  /** Rounded average of the stored ratings, or `null` when there are none. */
  rating: number | null;
  /** Number of review documents stored for the doctor. */
  reviewCount: number;
}

/** A single review as returned by the public doctor reviews endpoint. */
export interface DoctorReview {
  id: string;
  rating: number | null;
  comment: string;
  reviewerName: string;
  createdAt: string | null;
}

/** Payload of `GET /api/reviews/doctor/:doctorId` (public). */
export interface DoctorReviewsData {
  doctorId: string;
  doctorName: string;
  reviews: DoctorReview[];
  stats: ReviewStats;
}

/** The review a patient already wrote for an appointment, when there is one. */
export interface ExistingReview {
  rating: number | null;
  comment: string;
  createdAt: string | null;
}

/**
 * Payload of `GET /api/reviews/eligibility/:appointmentId`. The backend
 * re-derives ownership, payment and completion status from MongoDB, so this is
 * the only source of truth the form trusts before submitting.
 */
export interface ReviewEligibility {
  appointmentId: string;
  doctorId: string | null;
  status: string;
  paymentStatus: string;
  paid: boolean;
  completed: boolean;
  eligible: boolean;
  alreadyReviewed: boolean;
  /** Human-readable reason a review cannot be written right now, if any. */
  reason: string | null;
  review: ExistingReview | null;
}

/** Request body of `POST /api/reviews`. Only `appointmentId` is trusted as a locator. */
export interface SubmitReviewInput {
  appointmentId: string;
  /** Whole number from 1 to 5. */
  rating: number;
  comment: string;
}

/** Payload of `POST /api/reviews`. */
export interface SubmitReviewData {
  id: string;
  appointmentId: string;
  doctorId: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  /** Fresh stats for the reviewed doctor, recomputed after the insert. */
  stats: ReviewStats;
}
