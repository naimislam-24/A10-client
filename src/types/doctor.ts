export type DoctorVerificationStatus = "pending" | "approved" | "rejected";

/** Next available consultation slot summary returned with public doctor cards. */
export interface PublicDoctorNextSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: string;
}

/** Safe public doctor profile returned by `GET /api/doctors/public`. */
export interface PublicDoctor {
  id: string;
  name: string;
  image: string | null;
  specialty: string;
  specialtyTitle: string;
  department: string;
  clinic: string;
  city: string;
  consultationFee: string;
  verificationStatus: DoctorVerificationStatus;
  verifiedSpecialist: boolean;
  /** Present on the doctor profile endpoint. */
  verified?: boolean;
  /** Optional listing fields, rendered by cards when the API includes them. */
  hospitalAffiliation?: string;
  experienceYears?: number | null;
  rating?: number | null;
  reviewCount?: number;
  /** Consultation modes offered in upcoming real slots. */
  consultationModes?: string[];
  nextAvailableSlot?: PublicDoctorNextSlot | null;
  availableSlotCount?: number;
}

/** Full public profile returned by `GET /api/doctors/public/:id`. */
export interface PublicDoctorDetail extends PublicDoctor {
  verified: boolean;
  rating: number | null;
  reviewCount: number;
  hospitalAffiliation: string;
  registrationNumber: string;
  experienceYears: number | null;
  languages: string[];
  biography: string;
  clinicalExpertise: string[];
  areasOfSpecialization: string[];
  qualifications: string[];
  certifications: string[];
}

/** A written public patient review for a specialist. */
export interface PublicDoctorReview {
  id: string;
  reviewerName: string;
  rating: number | null;
  comment: string;
  createdAt: string | null;
}

/** Sort order supported by `GET /api/doctors/public`. */
export type PublicDoctorSort = "default" | "rating";

/** Server-side pagination metadata returned by `GET /api/doctors/public`. */
export interface PublicDoctorPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/** Payload of `GET /api/doctors/public`. */
export interface PublicDoctorListData {
  doctors: PublicDoctor[];
  pagination?: PublicDoctorPagination;
}

/** Payload of `GET /api/doctors/public/:id`. */
export interface PublicDoctorDetailData {
  doctor: PublicDoctorDetail;
  reviews: PublicDoctorReview[];
}

/** A real consultation slot returned by `GET /api/doctors/public/:id/slots`. */
export interface PublicDoctorSlot {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "Online" | "In-Person" | string;
  fee: number;
  status: "Available" | "Booked" | "Expired" | "Unavailable" | string;
  isExpired: boolean;
  isBookable: boolean;
}

/** Payload of `GET /api/doctors/public/:id/slots`. */
export interface PublicDoctorSlotsData {
  doctorId: string;
  slots: PublicDoctorSlot[];
}

/**
 * An approved, verified doctor returned by `GET /api/featured-doctors`.
 * Rated doctors come first; `rating` stays `null` when a doctor has no valid
 * patient rating yet so the UI never shows invented data.
 */
export interface FeaturedDoctor extends PublicDoctor {
  rating: number | null;
  reviewCount: number;
  hospitalAffiliation: string;
  experienceYears: number | null;
}

/** Payload of `GET /api/featured-doctors`. */
export interface FeaturedDoctorListData {
  doctors: FeaturedDoctor[];
}

/** Payload of `GET /api/public/stats` — real aggregates for the banner. */
export interface PublicPlatformStats {
  /** Active approved/verified doctor accounts. */
  verifiedDoctors: number;
  /** Active registered patient accounts. */
  registeredPatients: number;
  departments: number;
  totalAppointments: number;
  completedConsultations: number;
  /** Appointments with a completed status (same aggregate as completedConsultations). */
  completedAppointments: number;
  averageRating: number | null;
  reviewCount: number;
  /** Average rating as a percentage of 5; `null` until the first review. */
  satisfactionRate: number | null;
  activeBookings: number;
  doubleBookedSlots: number;
  doubleBookedRate: number;
}

export interface PublicStatsData {
  stats: PublicPlatformStats;
}

export interface PublicDoctorParams {
  department?: string;
  search?: string;
  /** City / location filter (matches city or clinic). */
  location?: string;
  /** Backwards-compatible alias of `location`. */
  city?: string;
  minFee?: number;
  maxFee?: number;
  sort?: PublicDoctorSort;
  page?: number;
  limit?: number;
  verifiedOnly?: boolean;
}
