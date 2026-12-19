import { LogIn } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function LoginPage() {
  return (
    <PagePlaceholder
      icon={LogIn}
      eyebrow="Authentication · Phase 4"
      title="Welcome back to CareSync"
      description="Sign in to access your appointments, prescriptions, and role-based workspace. Secure authentication screens arrive in the authentication phase."
    />
  );
}
