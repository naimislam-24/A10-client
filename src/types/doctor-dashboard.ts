import type { PaymentStatus } from "@/lib/dashboard-data";

export type DoctorDashboardAppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface DoctorDashboardDoctor {
  id: string;
  name: string;
  email: string;
  image: string | null;
  department: string;
  specialtyTitle: string;
  clinic: string;
  city: string;
}

export interface DoctorDashboardTodayAppointments {
  total: number;
  completed: number;
  remaining: number;
  nextTime: string | null;
}

export interface DoctorDashboardTotalPatients {
  total: number;
  newThisMonth: number;
  newLastMonth: number;
  /** Month-over-month growth in percent, or null when last month had none. */
  growthPercent: number | null;
}

export interface DoctorDashboardWeeklySummary {
  total: number;
  previousWeekTotal: number;
  /** Week-over-week change in percent, or null when last week had no earnings. */
  percentChange: number | null;
  currency: string;
  weekStart: string;
  weekEnd: string;
}

export interface DoctorDashboardAverageRating {
  rating: number | null;
  reviewCount: number;
}

export interface DoctorDashboardStats {
  todayAppointments: DoctorDashboardTodayAppointments;
  totalPatients: DoctorDashboardTotalPatients;
  weeklyEarnings: DoctorDashboardWeeklySummary;
  averageRating: DoctorDashboardAverageRating;
}

export interface DoctorDashboardScheduleItem {
  id: string;
  time: string;
  startTime: string;
  endTime: string;
  patientName: string;
  patientImage: string | null;
  reason: string;
  mode: string;
  status: DoctorDashboardAppointmentStatus;
  paymentStatus: PaymentStatus;
}

export interface DoctorDashboardEarningsDay {
  date: string;
  day: string;
  earnings: number;
}

export interface DoctorDashboardWeeklyEarnings {
  weekStart: string;
  weekEnd: string;
  previousWeekStart: string;
  previousWeekEnd: string;
  currency: string;
  total: number;
  previousWeekTotal: number;
  percentChange: number | null;
  days: DoctorDashboardEarningsDay[];
}

export interface DoctorDashboardAppointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientImage: string | null;
  date: string;
  startTime: string;
  endTime: string;
  mode: string;
  fee: number;
  currency: string;
  status: DoctorDashboardAppointmentStatus;
  paymentStatus: PaymentStatus;
  reason: string;
  createdAt: string | null;
}

export interface DoctorDashboardReview {
  id: string;
  patientName: string;
  patientImage: string | null;
  rating: number;
  comment: string;
  createdAt: string | null;
}

export interface DoctorDashboardData {
  doctor: DoctorDashboardDoctor;
  today: string;
  nowTime: string;
  stats: DoctorDashboardStats;
  todaySchedule: DoctorDashboardScheduleItem[];
  weeklyEarnings: DoctorDashboardWeeklyEarnings;
  upcomingAppointments: DoctorDashboardAppointment[];
  upcomingTotal: number;
  recentReviews: DoctorDashboardReview[];
}
