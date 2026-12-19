import { Mail } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function ContactPage() {
  return (
    <PagePlaceholder
      icon={Mail}
      eyebrow="Public Website · Phase 3"
      title="Contact CareSync"
      description="Questions about booking a consultation or partnering with CareSync? Our contact form and support channels arrive in the public website phase."
    />
  );
}
