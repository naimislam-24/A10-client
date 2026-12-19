import { CalendarX2 } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function PatientCancelAppointmentPage() {
  return (
    <ModulePlaceholder
      eyebrow="Patient Dashboard"
      title="Cancel Appointment"
      description="Review eligible pending appointments, confirm cancellations in a dialog, and track cancellation status."
      icon={CalendarX2}
      emptyTitle="No eligible appointments"
      emptyDescription="Cancellation eligibility rules and the confirmation dialog will be implemented in the role-based dashboard phase."
    />
  );
}
