import { UserRound } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function ProfilePage() {
  return (
    <PagePlaceholder
      icon={UserRound}
      eyebrow="Authentication · Phase 4"
      title="My Profile"
      description="Manage your personal details, contact information, and account preferences. Profile management arrives in the authentication phase."
    />
  );
}
