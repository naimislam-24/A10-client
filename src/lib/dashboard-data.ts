/**
 * TEMPORARY MOCK DATA — UI development only.
 *
 * Everything in this file is sample content used to render dashboard screens
 * before the Express/MongoDB backend is connected. Do NOT ship as-is:
 * replace the exports below with typed responses from the API service layer
 * (see the backend integration phase) — component call sites can stay stable.
 */

export type AppointmentStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled";

export type PaymentStatus = "paid" | "unpaid" | "refunded";

export interface AppointmentRow {
  id: string;
  patient: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  payment: PaymentStatus;
}

export interface TopDoctor {
  name: string;
  specialty: string;
  appointments: number;
  rating: number;
  revenue: string;
}

export const adminStats = [
  {
    label: "Total Patients",
    value: "2,847",
    change: "+12.5%",
    trend: "up" as const,
    hint: "vs last month",
  },
  {
    label: "Total Doctors",
    value: "86",
    change: "+4",
    trend: "up" as const,
    hint: "new this month",
  },
  {
    label: "Appointments Today",
    value: "128",
    change: "+8.2%",
    trend: "up" as const,
    hint: "vs yesterday",
  },
  {
    label: "Revenue (This Month)",
    value: "$48,290",
    change: "+15.3%",
    trend: "up" as const,
    hint: "vs last month",
  },
];

export const monthlyActivity = [
  { month: "Jan", appointments: 420, revenue: 28000 },
  { month: "Feb", appointments: 480, revenue: 31500 },
  { month: "Mar", appointments: 450, revenue: 30200 },
  { month: "Apr", appointments: 540, revenue: 35800 },
  { month: "May", appointments: 610, revenue: 39400 },
  { month: "Jun", appointments: 580, revenue: 37600 },
  { month: "Jul", appointments: 650, revenue: 42100 },
  { month: "Aug", appointments: 720, revenue: 45800 },
  { month: "Sep", appointments: 690, revenue: 44300 },
  { month: "Oct", appointments: 760, revenue: 47900 },
  { month: "Nov", appointments: 810, revenue: 51200 },
  { month: "Dec", appointments: 128, revenue: 48290 },
];

export const statusBreakdown = [
  { name: "Completed", value: 62, color: "#10b981" },
  { name: "Confirmed", value: 21, color: "#0ea5e9" },
  { name: "Pending", value: 11, color: "#f59e0b" },
  { name: "Cancelled", value: 6, color: "#f43f5e" },
];

export const adminAppointments: AppointmentRow[] = [
  {
    id: "APT-1042",
    patient: "Sarah Mitchell",
    doctor: "Dr. James Wilson",
    specialty: "Cardiology",
    date: "Dec 19, 2026",
    time: "09:00 AM",
    status: "confirmed",
    payment: "paid",
  },
  {
    id: "APT-1043",
    patient: "Michael Chen",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Cardiology",
    date: "Dec 19, 2026",
    time: "09:30 AM",
    status: "pending",
    payment: "unpaid",
  },
  {
    id: "APT-1044",
    patient: "Emily Davis",
    doctor: "Dr. Priya Sharma",
    specialty: "Dermatology",
    date: "Dec 19, 2026",
    time: "10:00 AM",
    status: "completed",
    payment: "paid",
  },
  {
    id: "APT-1045",
    patient: "David Park",
    doctor: "Dr. Omar Faruk",
    specialty: "Neurology",
    date: "Dec 19, 2026",
    time: "10:30 AM",
    status: "confirmed",
    payment: "paid",
  },
  {
    id: "APT-1046",
    patient: "Lisa Anderson",
    doctor: "Dr. Sofia Martinez",
    specialty: "Pediatrics",
    date: "Dec 19, 2026",
    time: "11:00 AM",
    status: "cancelled",
    payment: "refunded",
  },
  {
    id: "APT-1047",
    patient: "James Taylor",
    doctor: "Dr. Daniel Kim",
    specialty: "Orthopedics",
    date: "Dec 19, 2026",
    time: "11:30 AM",
    status: "completed",
    payment: "paid",
  },
  {
    id: "APT-1048",
    patient: "Olivia Brown",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Cardiology",
    date: "Dec 19, 2026",
    time: "12:00 PM",
    status: "pending",
    payment: "unpaid",
  },
  {
    id: "APT-1049",
    patient: "Noah Williams",
    doctor: "Dr. Priya Sharma",
    specialty: "Dermatology",
    date: "Dec 19, 2026",
    time: "12:30 PM",
    status: "confirmed",
    payment: "paid",
  },
];

export const topDoctors: TopDoctor[] = [
  {
    name: "Dr. Ayesha Rahman",
    specialty: "Cardiology",
    appointments: 148,
    rating: 4.9,
    revenue: "$12,480",
  },
  {
    name: "Dr. James Wilson",
    specialty: "Cardiology",
    appointments: 132,
    rating: 4.8,
    revenue: "$11,220",
  },
  {
    name: "Dr. Priya Sharma",
    specialty: "Dermatology",
    appointments: 121,
    rating: 4.8,
    revenue: "$9,860",
  },
  {
    name: "Dr. Omar Faruk",
    specialty: "Neurology",
    appointments: 98,
    rating: 4.7,
    revenue: "$8,940",
  },
  {
    name: "Dr. Sofia Martinez",
    specialty: "Pediatrics",
    appointments: 87,
    rating: 4.9,
    revenue: "$7,310",
  },
];

export const departmentLoad = [
  { name: "Cardiology", value: 82 },
  { name: "Dermatology", value: 64 },
  { name: "Neurology", value: 51 },
  { name: "Pediatrics", value: 46 },
  { name: "Orthopedics", value: 38 },
];

export const doctorStats = [
  {
    label: "Today's Appointments",
    value: "12",
    change: "3 remaining",
    trend: "up" as const,
    hint: "next at 2:00 PM",
  },
  {
    label: "Total Patients",
    value: "1,284",
    change: "+18",
    trend: "up" as const,
    hint: "this month",
  },
  {
    label: "This Week's Earnings",
    value: "$3,420",
    change: "+9.4%",
    trend: "up" as const,
    hint: "vs last week",
  },
  {
    label: "Average Rating",
    value: "4.9",
    change: "214 reviews",
    trend: "up" as const,
    hint: "top 5% of doctors",
  },
];

export const weeklyEarnings = [
  { day: "Mon", earnings: 520 },
  { day: "Tue", earnings: 640 },
  { day: "Wed", earnings: 480 },
  { day: "Thu", earnings: 720 },
  { day: "Fri", earnings: 610 },
  { day: "Sat", earnings: 450 },
  { day: "Sun", earnings: 0 },
];

export interface ScheduleItem {
  time: string;
  patient: string;
  type: "In-person" | "Video";
  reason: string;
  status: AppointmentStatus;
}

export const todaySchedule: ScheduleItem[] = [
  {
    time: "09:00 AM",
    patient: "Sarah Mitchell",
    type: "In-person",
    reason: "Follow-up · Hypertension",
    status: "completed",
  },
  {
    time: "09:30 AM",
    patient: "Michael Chen",
    type: "Video",
    reason: "Chest pain consultation",
    status: "completed",
  },
  {
    time: "10:15 AM",
    patient: "Emily Davis",
    type: "In-person",
    reason: "ECG review",
    status: "completed",
  },
  {
    time: "11:00 AM",
    patient: "David Park",
    type: "Video",
    reason: "Medication adjustment",
    status: "confirmed",
  },
  {
    time: "11:45 AM",
    patient: "Lisa Anderson",
    type: "In-person",
    reason: "Annual heart checkup",
    status: "confirmed",
  },
  {
    time: "02:00 PM",
    patient: "James Taylor",
    type: "In-person",
    reason: "Post-surgery follow-up",
    status: "pending",
  },
];

export const doctorAppointments: AppointmentRow[] = [
  {
    id: "APT-1042",
    patient: "Sarah Mitchell",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Follow-up",
    date: "Dec 19, 2026",
    time: "09:00 AM",
    status: "completed",
    payment: "paid",
  },
  {
    id: "APT-1045",
    patient: "David Park",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Consultation",
    date: "Dec 19, 2026",
    time: "11:00 AM",
    status: "confirmed",
    payment: "paid",
  },
  {
    id: "APT-1051",
    patient: "Olivia Brown",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Checkup",
    date: "Dec 20, 2026",
    time: "10:00 AM",
    status: "confirmed",
    payment: "paid",
  },
  {
    id: "APT-1058",
    patient: "Noah Williams",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Follow-up",
    date: "Dec 20, 2026",
    time: "03:30 PM",
    status: "pending",
    payment: "unpaid",
  },
];

export const doctorReviews = [
  {
    patient: "Emily Davis",
    rating: 5,
    date: "2 days ago",
    comment:
      "Dr. Rahman explained everything clearly and made me feel at ease during the whole checkup.",
  },
  {
    patient: "David Park",
    rating: 5,
    date: "5 days ago",
    comment:
      "Very thorough consultation. The medication adjustment worked within a week.",
  },
  {
    patient: "Lisa Anderson",
    rating: 4,
    date: "1 week ago",
    comment: "Great doctor, though the waiting time was a little longer than expected.",
  },
];

export const patientStats = [
  {
    label: "Upcoming Visits",
    value: "2",
    change: "Next in 2 days",
    trend: "up" as const,
    hint: "Dec 21, 2026",
  },
  {
    label: "Completed Visits",
    value: "14",
    change: "+2",
    trend: "up" as const,
    hint: "this year",
  },
  {
    label: "Active Prescriptions",
    value: "6",
    change: "1 refill due",
    trend: "up" as const,
    hint: "within 7 days",
  },
  {
    label: "Total Spent",
    value: "$860",
    change: "$120",
    trend: "up" as const,
    hint: "last 3 months",
  },
];

export const nextAppointment = {
  doctor: "Dr. Ayesha Rahman",
  specialty: "Cardiology · Senior Consultant",
  date: "Sunday, Dec 21, 2026",
  time: "10:30 AM – 11:00 AM",
  type: "Video consultation",
  location: "MediCare+ Heart Center, Room 402",
  fee: "$60",
  reason: "Routine heart checkup and blood pressure review",
};

export const patientHistory: AppointmentRow[] = [
  {
    id: "APT-0998",
    patient: "Rafiul Islam",
    doctor: "Dr. Priya Sharma",
    specialty: "Dermatology",
    date: "Nov 28, 2026",
    time: "04:00 PM",
    status: "completed",
    payment: "paid",
  },
  {
    id: "APT-0961",
    patient: "Rafiul Islam",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Cardiology",
    date: "Nov 10, 2026",
    time: "10:30 AM",
    status: "completed",
    payment: "paid",
  },
  {
    id: "APT-0924",
    patient: "Rafiul Islam",
    doctor: "Dr. Omar Faruk",
    specialty: "Neurology",
    date: "Oct 22, 2026",
    time: "01:15 PM",
    status: "completed",
    payment: "paid",
  },
  {
    id: "APT-0887",
    patient: "Rafiul Islam",
    doctor: "Dr. Ayesha Rahman",
    specialty: "Cardiology",
    date: "Sep 14, 2026",
    time: "09:45 AM",
    status: "cancelled",
    payment: "refunded",
  },
];

export const recommendedDoctors = [
  {
    name: "Dr. Sofia Martinez",
    specialty: "Pediatrics",
    rating: 4.9,
    fee: "$45",
    available: "Today, 4:30 PM",
  },
  {
    name: "Dr. James Wilson",
    specialty: "Cardiology",
    rating: 4.8,
    fee: "$70",
    available: "Tomorrow, 9:00 AM",
  },
  {
    name: "Dr. Daniel Kim",
    specialty: "Orthopedics",
    rating: 4.7,
    fee: "$55",
    available: "Dec 22, 11:00 AM",
  },
];

export const healthVitals = [
  { label: "Blood Pressure", value: "120/80", unit: "mmHg", note: "Normal" },
  { label: "Heart Rate", value: "72", unit: "bpm", note: "Resting" },
  { label: "Blood Sugar", value: "98", unit: "mg/dL", note: "Fasting" },
  { label: "Weight", value: "74", unit: "kg", note: "BMI 23.4" },
];
