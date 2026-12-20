import DashboardShell from "@/components/dashboard/shared/DashboardShell";
import { Navbar } from "@/components/layout/Navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <DashboardShell>{children}</DashboardShell>
    </>
  );
}
