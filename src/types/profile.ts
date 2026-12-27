import type { UserRole } from "./auth";

export interface ProfileRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image: string | null;
  phone: string;
  bio: string;
  department: string;
  specialtyTitle: string;
  clinic: string;
  city: string;
  consultationFee: string;
  licenseNumber: string;
  verificationStatus: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

/** Payload of `GET /api/profile` and `PATCH /api/profile`. */
export interface ProfileData {
  profile: ProfileRecord;
}

/**
 * Editable profile fields. `role` and `email` are intentionally absent — the
 * backend rejects any attempt to change them.
 */
export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  bio?: string;
  image?: string | null;
  department?: string;
  specialtyTitle?: string;
  clinic?: string;
  city?: string;
  consultationFee?: string;
  licenseNumber?: string;
}
