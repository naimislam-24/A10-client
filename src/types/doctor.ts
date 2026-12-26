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

/** Payload of `GET /api/doctors/public`. */
export interface PublicDoctorListData {
  doctors: PublicDoctor[];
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

/** A top-rated verified doctor returned by `GET /api/featured-doctors`. */
export interface FeaturedDoctor extends PublicDoctor {
  /** Always populated: the endpoint only returns rated doctors. */
  rating: number;
  reviewCount: number;
  hospitalAffiliation: string;
  experienceYears: number | null;
}

/** Payload of `GET /api/featured-doctors`. */
export interface FeaturedDoctorListData {
  doctors: FeaturedDoctor[];
}

export interface PublicDoctorParams {
  department?: string;
  search?: string;
  verifiedOnly?: boolean;
}
