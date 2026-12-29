import {
  CalendarDays,
  CreditCard,
  ListOrdered,
  Stethoscope,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";

interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: HowItWorksStep[] = [
  {
    number: "01",
    title: "Find Doctor",
    description:
      "Discover verified medical specialists based on your medical needs, department, location, experience, and consultation fees.",
    icon: UserRoundSearch,
  },
  {
    number: "02",
    title: "Pick Slot",
    description:
      "Explore available consultation schedules and choose your preferred date, time, and consultation mode (Online or In-Person).",
    icon: CalendarDays,
  },
  {
    number: "03",
    title: "Instant Payment",
    description:
      "Securely complete your appointment payment through the available payment gateway and receive booking confirmation.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Get Consultation",
    description:
      "Connect with your selected specialist through an online or in-person consultation and receive professional medical guidance and digital prescriptions.",
    icon: Stethoscope,
  },
];

/**
 * Homepage "How CareSync Works" section: four equal-height cards walking
 * patients through the appointment journey. Uses the same token palette,
 * spacing, and hover treatment as the surrounding homepage sections.
 */
export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative w-full scroll-mt-20 overflow-hidden border-t border-border/60 bg-background py-14 sm:py-16 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 size-72 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-accent-foreground">
            <ListOrdered aria-hidden="true" className="size-3.5" />
            Your Care Journey
          </span>

          <h2
            id="how-it-works-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            How CareSync Works
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Getting the right medical care has never been easier. Follow four
            simple steps to connect with trusted medical specialists and receive
            quality healthcare.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(16,37,40,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_18px_38px_-16px_rgba(8,89,92,0.28)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>

                  <span
                    aria-hidden="true"
                    className="text-3xl font-bold leading-none tracking-tight text-primary/20 transition-colors duration-200 group-hover:text-primary/35"
                  >
                    {step.number}
                  </span>
                </div>

                <div className="mt-5 flex flex-1 flex-col">
                  <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                    Step {step.number}
                  </p>
                  <h3 className="mt-1 text-lg font-bold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
