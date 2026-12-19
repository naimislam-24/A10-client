import { ShieldCheck } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function AdminDoctorVerificationPage() {
  return (
    <ModulePlaceholder
      eyebrow="Admin Dashboard"
      title="Doctor Verification & Management"
      description="Review doctor applications, inspect submitted certificates, approve or reject applicants, and manage account status."
      icon={ShieldCheck}
      emptyTitle="Doctor applications will appear here"
      emptyDescription="The verification queue, certificate viewer, and account actions will be implemented in the role-based dashboard phase."
    />
  );
}
