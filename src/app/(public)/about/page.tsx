import { HeartHandshake } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function AboutPage() {
  return (
    <PagePlaceholder
      icon={HeartHandshake}
      eyebrow="Public Website · Phase 3"
      title="About CareSync"
      description="CareSync is building a more connected healthcare experience where patients can discover verified specialists, book telehealth visits, and manage their care with confidence."
    />
  );
}
