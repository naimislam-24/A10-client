import { Users } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function DoctorPatientsPage() {
  return (
    <ModulePlaceholder
      eyebrow="Doctor Dashboard"
      title="My Patients Queue"
      description="Review scheduled patients, appointment details, medical history, symptoms, attendance, prescriptions, and consultation notes."
      icon={Users}
      emptyTitle="Patient queue is empty"
      emptyDescription="Queue management, consultation notes, and prescription interfaces will be implemented in the role-based dashboard phase."
    />
  );
}
