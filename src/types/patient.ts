export type PatientAppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type ConsultationMode = "Online" | "In-Person";

export type AppointmentFilter = "all" | "upcoming" | "completed" | "cancelled";

export interface PatientAppointment {
  id: string;
  patientId: string;
  patientName?: string;
  doctorId: string;
  doctorName: string;
  doctorImage: string | null;
  department: string;
  clinicName: string;
  /** Calendar day in `YYYY-MM-DD` format. */
  date: string;
  /** 24-hour clock time in `HH:mm` format. */
  startTime: string;
  endTime: string;
  mode: ConsultationMode | string;
  fee: number;
  currency: string;
  status: PatientAppointmentStatus;
  slotId: string | null;
  paymentStatus: string | null;
  /** Whether a document already exists in `reviews` for this appointment. */
  hasReviewed?: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  cancelledAt: string | null;
}

export interface PatientAppointmentStats {
  total: number;
  upcoming: number;
  completed: number;
  cancelled: number;
  pending: number;
  confirmed: number;
}

/** Payload of `GET /api/appointments/patient/:patientId`. */
export interface PatientAppointmentsData {
  appointments: PatientAppointment[];
  total: number;
  stats: PatientAppointmentStats;
}

/** Payload of `GET /api/dashboard/patient/:patientId/stats`. */
export interface PatientDashboardData {
  stats: PatientAppointmentStats;
  recentAppointments: PatientAppointment[];
}

/** Payload of `PATCH /api/appointments/:id/cancel`. */
export interface CancelAppointmentData {
  appointment: PatientAppointment;
  slotReleased: boolean;
}

export type KnownPaymentStatus = "success" | "pending" | "failed" | "refunded";

/** Known statuses keep editor autocomplete while still accepting API values. */
export type PaymentStatus = KnownPaymentStatus | (string & {});

export interface PatientTransaction {
  id: string;
  transactionId: string;
  appointmentId: string | null;
  doctorId: string;
  doctorName: string;
  patientName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentDate: string | null;
  createdAt: string | null;
  canDownloadReceipt: boolean;
}

/** Payload of `GET /api/payments/patient/:patientId`. */
export interface PatientTransactionsData {
  transactions: PatientTransaction[];
  total: number;
}
