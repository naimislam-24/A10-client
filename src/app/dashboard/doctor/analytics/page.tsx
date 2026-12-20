import { Wallet } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function DoctorAnalyticsPage() {
  return (
    <ModulePlaceholder
      eyebrow="Doctor Dashboard"
      title="Analytics & Earnings"
      // title="Schedule & Slots"
      description="Track total appointments, total earnings, completed consultations, patient ratings, and monthly revenue trends."
      icon={Wallet}
      emptyTitle="Earnings analytics coming soon"
      emptyDescription="Revenue charts and consultation metrics will be implemented in the role-based dashboard phase."
    />
  );
}
