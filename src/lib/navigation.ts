import {
  Bot,
  Building2,
  CalendarCheck,
  CalendarClock,
  ChartColumn,
  CreditCard,
  HeartPulse,
  LayoutDashboard,
  ListOrdered,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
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
    label: "Clinics & Departments",
    href: "/departments",
    icon: Building2,
    description: "Explore clinics and medical departments",
  },
  {
    label: "How It Works",
    href: "/#how-it-works",
    icon: ListOrdered,
    description: "Four simple steps from finding a doctor to consultation",
  },
  {
    label: "AI Health Assistant",
    href: "/ai-assistant",
    icon: Bot,
    description: "Get guidance on symptoms and suitable specialties",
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
    dashboardPath: "/dashboard/admin",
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
    dashboardPath: "/dashboard/patient",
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
      description: "Platform KPIs, revenue trends, and review workload",
    },
    {
      label: "Doctors",
      href: "/dashboard/admin/doctors",
      icon: Stethoscope,
      description: "Manage doctor accounts, badges, and suspensions",
    },
    {
      label: "Verification",
      href: "/dashboard/admin/verification",
      icon: ShieldCheck,
      description: "Review pending doctor applications and documents",
    },
    {
      label: "Users",
      href: "/dashboard/admin/users",
      icon: Users,
      description: "Search accounts and manage workspace roles",
    },
    {
      label: "Appointments",
      href: "/dashboard/admin/appointments",
      icon: CalendarCheck,
      description: "Platform-wide consultation records and statuses",
    },
    {
      label: "Transactions",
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
      label: "Booking Requests",
      href: "/dashboard/doctor/bookings",
      icon: CalendarCheck,
      description: "Review patient bookings, symptoms, and payment statuses",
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
      description: "Appointment stats and recent activity",
    },
    {
      label: "My Appointments",
      href: "/dashboard/patient/appointments",
      icon: CalendarCheck,
      description: "Upcoming, pending, and past visits",
    },
    {
      label: "Payment History",
      href: "/dashboard/patient/payments",
      icon: CreditCard,
      description: "Transactions, statuses, and receipts",
    },
  ],
};

export const dashboardBreadcrumbLabels: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/admin": "Admin",
  "/dashboard/admin/analytics": "Global Overview Analytics",
  "/dashboard/admin/doctorverification": "Doctor Verification & Management",
  "/dashboard/admin/doctors": "Doctors",
  "/dashboard/admin/verification": "Verification",
  "/dashboard/admin/users": "Users",
  "/dashboard/admin/appointments": "Appointments",
  "/dashboard/admin/transactions": "Transaction Audit",
  "/dashboard/doctor": "Doctor",
  "/dashboard/doctor/bookings": "Booking Requests",
  "/dashboard/doctor/analytics": "Analytics & Earnings",
  "/dashboard/doctor/schedule": "Manage Schedule & Slots",
  "/dashboard/doctor/patients": "My Patients Queue",
  "/dashboard/patient": "Patient",
  "/dashboard/patient/appointments": "My Appointments",
  "/dashboard/patient/payments": "Payment History",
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

/**
 * Destination after a successful sign-in.
 *
 * The proxy (and the dashboard guards) bounce signed-out visitors to
 * `/sign-in?callbackUrl=…` so "Go to Dashboard" returns to the page that was
 * asked for instead of dropping the visitor on the homepage. The callback is
 * only honoured when it is a same-origin path inside the workspace of the role
 * that just signed in — a crafted link can never send an account into another
 * role's protected workspace or off-site. Everything else keeps the homepage.
 */
export function resolvePostSignInDestination(
  callbackUrl: string | null | undefined,
  role?: string | null,
): string {
  if (!callbackUrl || !role || !(role in roleMeta)) return "/";

  // Browsers normalise `\` to `/`, so reject it up-front rather than letting a
  // crafted value quietly resolve into a different path.
  if (callbackUrl.includes("\\")) return "/";

  const origin = "http://caresync.local";
  let url: URL;

  try {
    url = new URL(callbackUrl, origin);
  } catch {
    return "/";
  }

  // Rejects absolute and protocol-relative URLs (`//evil.example`) as well as
  // anything that escaped the origin after normalisation.
  if (url.origin !== origin) return "/";

  const home = dashboardHomeForRole(role);
  const { pathname } = url;

  // Validate the path alone; the query string and fragment travel with it.
  if (pathname !== home && !pathname.startsWith(`${home}/`)) return "/";

  return `${pathname}${url.search}${url.hash}`;
}
