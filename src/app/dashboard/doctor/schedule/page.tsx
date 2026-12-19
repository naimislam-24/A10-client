import { CalendarClock } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function DoctorSchedulePage() {
  return (
    <ModulePlaceholder
      eyebrow="Doctor Dashboard"
      title="Manage Schedule & Slots"
      description="Create, edit, and remove consultation slots with date, time range, consultation fee, and online or in-person mode."
      icon={CalendarClock}
      emptyTitle="No consultation slots yet"
      emptyDescription="Slot creation with duplicate-time prevention will be implemented in the role-based dashboard phase."
    />
  );
}
