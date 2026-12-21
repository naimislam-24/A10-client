import {
  Bot,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  ChartColumn,
  CreditCard,
  HeartHandshake,
  HeartPulse,
  LayoutDashboard,
  Mail,
  ReceiptText,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types";

export interface PublicNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export const publicNavigation: PublicNavItem[] = [
  {
    label: "Home",
    href: "/",
    icon: HeartPulse,
    description: "Back to the CareSync home page",
  },
  {
    label: "Find Specialists",
    href: "/find-specialists",
    icon: Users,
    description: "Search verified doctors by specialty and availability",
  },
  {
    label: "Departments",
    href: "/departments",
    icon: Building2,
    description: "Explore clinics and medical departments",
  },
  {
    label: "AI Health Assistant",
    href: "/ai-assistant",
    icon: Bot,
    description: "Get guidance on symptoms and suitable specialties",
  },
  {
    label: "About",
    href: "/about",
    icon: HeartHandshake,
    description: "Learn how CareSync improves access to care",
  },
  {
    label: "Contact",
    href: "/contact",
    icon: Mail,
    description: "Reach the CareSync support team",
  },
];

export const roleMeta: Record<
  UserRole,
  {
    label: string;
    workspace: string;
    description: string;
    dashboardPath: string;
    defaultUser: { name: string; email: string; initials: string };
  }
> = {
  admin: {
    label: "Administrator",
    workspace: "Admin Portal",
    description:
      "Verify doctors, monitor platform analytics, and audit transactions.",
    dashboardPath: "/dashboard/admin/analytics",
    defaultUser: {
      name: "Amina Rahman",
      email: "admin@caresync.health",
      initials: "AR",
    },
  },
  doctor: {
    label: "Doctor",
    workspace: "Doctor Portal",
    description:
      "Track earnings, manage consultation slots, and care for your patients.",
    dashboardPath: "/dashboard/doctor/analytics",
    defaultUser: {
      name: "Dr. Daniel Reyes",
      email: "dr.reyes@caresync.health",
      initials: "DR",
    },
  },
  patient: {
    label: "Patient",
    workspace: "Patient Portal",
    description:
      "Manage appointments, cancellations, and payment history in one place.",
    dashboardPath: "/dashboard/patient/appointments",
    defaultUser: {
      name: "Sofia Bennett",
      email: "sofia.bennett@example.com",
      initials: "SB",
    },
  },
};

export const dashboardNavigation: Record<UserRole, DashboardNavItem[]> = {
  admin: [
    {
      label: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
      description: "Hospital operations snapshot and recent activity",
    },
    {
      label: "Global Analytics",
      href: "/dashboard/admin/analytics",
      icon: ChartColumn,
      description: "Users, doctors, appointments, and revenue overview",
    },
    {
      label: "Doctor Verification",
      href: "/dashboard/admin/doctorverification",
      icon: ShieldCheck,
      description: "Review doctor applications and certificates",
    },
    {
      label: "Transaction Audit",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
      description: "Search and audit platform payment records",
    },
  ],
  doctor: [
    {
      label: "Overview",
      href: "/dashboard/doctor",
      icon: LayoutDashboard,
      description: "Today's schedule and consultation snapshot",
    },
    {
      label: "Manage Schedule & Slots",
      href: "/dashboard/doctor/analytics",
      icon: ChartColumn,
      description: "Appointments, earnings, and patient ratings",
    },
    {
      label: "My Patients Queue",
      href: "/dashboard/doctor/schedule",
      icon: CalendarClock,
      description: "Create and edit consultation slots",
    },
    {
      label: "Analytics & Earnings",
      href: "/dashboard/doctor/patients",
      icon: Users,
      description: "Review patients, visit notes, and prescriptions",
    },
  ],
  patient: [
    {
      label: "Overview",
      href: "/dashboard/patient",
      icon: LayoutDashboard,
      description: "Next visit, health vitals, and care summary",
    },
    {
      label: "My Appointments Page",
      href: "/dashboard/patient/appointments",
      icon: CalendarCheck,
      description: "Upcoming, pending, and completed appointments",
    },
    {
      label: "Payment History",
      href: "/dashboard/patient/cancel-appointment",
      icon: CalendarX2,
      description: "Review eligible appointments and cancellation status",
    },
    {
      label: "Cancel Appointment",
      href: "/dashboard/patient/payment-history",
      icon: CreditCard,
      description: "Invoices, payment status, and receipts",
    },
  ],
};

export const dashboardBreadcrumbLabels: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/admin": "Admin",
  "/dashboard/admin/analytics": "Global Overview Analytics",
  "/dashboard/admin/doctorverification": "Doctor Verification & Management",
  "/dashboard/admin/transactions": "Transaction Audit",
  "/dashboard/doctor": "Doctor",
  "/dashboard/doctor/analytics": "Analytics & Earnings",
  "/dashboard/doctor/schedule": "Manage Schedule & Slots",
  "/dashboard/doctor/patients": "My Patients Queue",
  "/dashboard/patient": "Patient",
  "/dashboard/patient/appointments": "My Appointments",
  "/dashboard/patient/cancel-appointment": "Cancel Appointment",
  "/dashboard/patient/payment-history": "Payment History",
};

export function getRoleFromPathname(pathname: string): UserRole | null {
  const roleSegment = pathname.split("/")[2];
  if (
    roleSegment === "admin" ||
    roleSegment === "doctor" ||
    roleSegment === "patient"
  ) {
    return roleSegment;
  }
  return null;
}

/** Workspace root that belongs to a role; unknown roles use the admin console. */
export function dashboardHomeForRole(role?: string | null): string {
  if (role === "doctor") return "/dashboard/doctor";
  if (role === "patient") return "/dashboard/patient";
  return "/dashboard/admin";
}
