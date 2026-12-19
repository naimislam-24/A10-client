import { Stethoscope } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function FindSpecialistsPage() {
  return (
    <PagePlaceholder
      icon={Stethoscope}
      eyebrow="Public Website · Phase 3"
      title="Find the right specialist for your care"
      description="Search verified CareSync doctors by medical specialty, consultation mode, availability, and patient rating. Full specialist search and filtering arrives in the public website phase."
    />
  );
}
