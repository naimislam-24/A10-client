export type Role = "admin" | "doctor" | "patient";

export function getRoleFromPathname(pathname: string): Role {
  if (pathname.startsWith("/dashboard/doctor")) return "doctor";
  if (pathname.startsWith("/dashboard/patient")) return "patient";
  return "admin";
}

export const rolePageMeta: Record<
  Role,
  { title: string; description: string; name: string; initials: string }
> = {
  admin: {
    title: "Dashboard Overview",
    description: "Welcome back, Arif. Here's what's happening across the hospital today.",
    name: "Arif Hasan",
    initials: "AH",
  },
  doctor: {
    title: "Doctor Dashboard",
    description: "Good morning, Dr. Rahman. You have 12 appointments scheduled today.",
    name: "Dr. Ayesha Rahman",
    initials: "AR",
  },
  patient: {
    title: "Patient Dashboard",
    description: "Good morning, Rafiul. Your next appointment is in 2 days.",
    name: "Rafiul Islam",
    initials: "RI",
  },
};
