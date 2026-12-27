import type { Metadata } from "next";

import { AiAssistantGate } from "@/components/ai-assistant/AiAssistantChat";

export const metadata: Metadata = {
  title: "AI Health Assistant",
  description:
    "Chat with the CareSync AI Health Assistant about your symptoms, get guidance on the right medical department, and see verified specialists from CareSync.",
};

export default function AiAssistantPage() {
  return (
    <section className="relative overflow-hidden bg-secondary/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <AiAssistantGate />
      </div>
    </section>
  );
}
