import type { PatientAppointment } from "@/types/patient";

/** Roles managed by the admin dashboard (same roles as Better Auth). */
export type AdminRole = "admin" | "doctor" | "patient";

export type VerificationStatus = "pending" | "approved" | "rejected";

export type AccountStatus = "active" | "suspended";

export type AdminAppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface AdminPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** A document link submitted with a doctor application, when one exists. */
export interface AdminDoctorDocument {
  name: string;
  url: string;
  type: "image" | "file" | "link";
}

export interface AdminDoctor {
  id: string;
  name: string;
  email: string;
  image: string | null;
  specialty: string;
  specialtyTitle: string;
  department: string;
  clinic: string;
  city: string;
  licenseNumber: string;
  consultationFee: string;
  verificationStatus: VerificationStatus;
  verifiedSpecialist: boolean;
  accountStatus: AccountStatus;
  suspensionReason: string | null;
  suspendedAt: string | null;
  reactivatedAt: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  applicationDate: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  documents: AdminDoctorDocument[];
}

/** Payload of `GET /api/admin/doctors` and `GET /api/admin/doctors/pending`. */
export interface AdminDoctorListData {
  doctors: AdminDoctor[];
  pagination: AdminPagination;
}

/** Payload of `GET /api/admin/doctors/:id` and every doctor mutation. */
export interface AdminDoctorData {
  doctor: AdminDoctor;
}

/** User list row — never contains password, session, or token material. */
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  image: string | null;
  emailVerified: boolean;
  verificationStatus: VerificationStatus | null;
  accountStatus: AccountStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

/** Payload of `GET /api/admin/users`. */
export interface AdminUserListData {
  users: AdminUser[];
  pagination: AdminPagination;
  /** Active administrator count, used to guard the last-admin rule. */
  adminCount: number;
}

/** Payload of `PATCH /api/admin/users/:id/role`. */
export interface AdminUserData {
  user: AdminUser;
}

export interface AdminOverviewSummary {
  /** Successful-payment revenue only; zero until payments are integrated. */
  revenue: number;
  revenueCurrency: string;
  revenueTransactions: number;
  revenueByCurrency: { currency: string; total: number; count: number }[];
  totalUsers: number;
  totalDoctors: number;
  pendingApplications: number;
  verifiedDoctors: number;
  totalAppointments: number;
  activeAppointments: number;
  completedAppointments: number;
}

export interface MonthlyRevenuePoint {
  key: string;
  month: string;
  revenue: number;
}

export interface AppointmentStatusCount {
  status: AdminAppointmentStatus;
  count: number;
}

export interface SpecialtyCount {
  name: string;
  count: number;
}

/** Payload of `GET /api/admin/overview`. */
export interface AdminOverviewData {
  summary: AdminOverviewSummary;
  monthlyRevenue: MonthlyRevenuePoint[];
  appointmentStatus: AppointmentStatusCount[];
  topSpecialties: SpecialtyCount[];
  generatedAt: string;
}

export type AdminAppointmentCounts = Record<
  "all" | AdminAppointmentStatus,
  number
>;

/** Payload of `GET /api/admin/appointments`. */
export interface AdminAppointmentListData {
  appointments: PatientAppointment[];
  counts: AdminAppointmentCounts;
  pagination: AdminPagination;
}

/** Read-only audit row returned by `GET /api/admin/transactions`. */
export interface AdminTransaction {
  id: string;
  transactionId: string;
  appointmentId: string | null;
  doctorId: string;
  doctorName: string;
  patientName: string;
  payerName: string;
  payerEmail: string | null;
  amount: number;
  currency: string;
  paymentMethod: string;
  /** Payment provider (Stripe, SSLCommerz, …) once gateways are integrated. */
  provider: string;
  paymentStatus: string;
  paymentDate: string | null;
  date: string | null;
  createdAt: string | null;
  canDownloadReceipt: boolean;
}

/** Payload of `GET /api/admin/transactions`. */
export interface AdminTransactionListData {
  transactions: AdminTransaction[];
  pagination: AdminPagination;
}

export interface DoctorListParams {
  page?: number;
  limit?: number;
  search?: string;
  verificationStatus?: string;
  accountStatus?: string;
}

export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

export interface AppointmentListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  from?: string;
  to?: string;
}

export interface TransactionListParams {
  page?: number;
  limit?: number;
  search?: string;
  paymentStatus?: string;
  provider?: string;
  from?: string;
  to?: string;
}
