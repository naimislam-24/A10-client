import { Bot } from "lucide-react";
import { PagePlaceholder } from "@/components/shared/PagePlaceholder";

export default function AiAssistantPage() {
  return (
    <PagePlaceholder
      icon={Bot}
      eyebrow="AI Health Assistant · Phase 6"
      title="AI Health Assistant"
      description="Share your symptoms to get guidance on suitable medical departments and specialists. The assistant never provides a definitive diagnosis and does not replace professional medical advice."
    />
  );
}
