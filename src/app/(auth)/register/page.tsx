import { UserPlus } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function RegisterPage() {
  return (
    <PagePlaceholder
      icon={UserPlus}
      eyebrow="Authentication · Phase 4"
      title="Create your CareSync account"
      description="Register as a patient to book specialists or apply as a doctor to join the CareSync network. Role-based registration screens arrive in the authentication phase."
    />
  );
}
