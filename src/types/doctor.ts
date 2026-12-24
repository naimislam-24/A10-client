export type DoctorVerificationStatus = "pending" | "approved" | "rejected";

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
}

/** Payload of `GET /api/doctors/public`. */
export interface PublicDoctorListData {
  doctors: PublicDoctor[];
}

export interface PublicDoctorParams {
  department?: string;
  search?: string;
  verifiedOnly?: boolean;
}
