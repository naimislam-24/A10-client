import AdminDashboardProvider from "@/components/dashboard/admin/AdminDashboardProvider";

/**
 * Admin workspace layout. The dashboard shell (sidebar/topbar) comes from the
 * parent `/dashboard` layout; this layer only makes sure the visitor is a
 * signed-in administrator and shares that admin with the nested pages.
 */
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminDashboardProvider>{children}</AdminDashboardProvider>;
}
