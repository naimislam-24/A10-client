/** A consultation booking stored in the `appointments` collection. */
export interface BookingRecord {
  id: string;
  bookingId: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorImage: string | null;
  department: string;
  clinicName: string;
  /** Calendar day in `YYYY-MM-DD` format. */
  date: string;
  startTime: string;
  endTime: string;
  mode: string;
  fee: number;
  currency: string;
  contactPhone: string;
  primarySymptoms: string;
  medicalHistory: string;
  /** `Pending` | `Confirmed` | `Completed` | `Cancelled` */
  bookingStatus: string;
  /** `Unpaid` | `Paid` | `Pending` | `Failed` | `Refunded` */
  paymentStatus: string;
  status: string;
  slotId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  cancelledAt: string | null;
}

export interface CreateBookingPayload {
  doctorId: string;
  slotId: string;
  contactPhone: string;
  primarySymptoms: string;
  medicalHistory?: string;
}

/** Payload of `POST /api/bookings`. */
export interface CreateBookingData {
  bookingId: string;
  booking: BookingRecord;
}

/** Payload of `GET /api/bookings/:bookingId` and doctor single-booking reads. */
export interface BookingData {
  booking: BookingRecord;
}

export interface DoctorBookingStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  paid: number;
  unpaid: number;
}

/** Payload of `GET /api/doctor/bookings`. */
export interface DoctorBookingsData {
  bookings: BookingRecord[];
  total: number;
  stats: DoctorBookingStats;
}
