import PatientDashboardProvider from "@/components/dashboard/patient/PatientDashboardProvider";

/**
 * Patient workspace layout. The dashboard shell (sidebar/topbar) comes from
 * the parent `/dashboard` layout; this layer only makes sure the visitor is a
 * signed-in patient and shares that patient with the nested pages.
 */
export default function PatientDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PatientDashboardProvider>{children}</PatientDashboardProvider>;
}
