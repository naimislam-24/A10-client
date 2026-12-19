import { CalendarCheck } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function PatientAppointmentsPage() {
  return (
    <ModulePlaceholder
      eyebrow="Patient Dashboard"
      title="My Appointments"
      description="View upcoming, completed, pending, confirmed, and cancelled appointments with full appointment details."
      icon={CalendarCheck}
      emptyTitle="No appointments to display"
      emptyDescription="Appointment tabs, filters, and detail views will be implemented in the role-based dashboard phase."
    />
  );
}
