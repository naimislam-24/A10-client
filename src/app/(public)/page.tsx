import { HeartPulse } from "lucide-react";
import Banner from "@/components/homepage/Banner";
import DepartmentSection from "@/components/homepage/DepartmentSection";
import FeaturedSpecialistsSection from "@/components/homepage/FeaturedSpecialistsSection";

// const dashboards = [
//   {
//     href: "/dashboard/admin",
//     title: "Admin Dashboard",
//     description:
//       "Hospital performance, appointments, doctors and department load at a glance.",
//     icon: ShieldCheck,
//     accent: "from-emerald-500 to-teal-600",
//   },
//   {
//     href: "/dashboard/doctor",
//     title: "Doctor Dashboard",
//     description:
//       "Today's schedule, upcoming appointments, earnings and patient reviews.",
//     icon: Stethoscope,
//     accent: "from-sky-500 to-blue-600",
//   },
//   {
//     href: "/dashboard/patient",
//     title: "Patient Dashboard",
//     description:
//       "Upcoming visit, health vitals, prescriptions and appointment history.",
//     icon: UserRound,
//     accent: "from-violet-500 to-purple-600",
//   },
// ];

export default function Home() {
  return (
    <>
      <div className="relative flex min-h-[calc(100vh-4rem)] flex-1 flex-col items-center justify-center overflow-hidden bg-brand-soft px-4 py-16">
        <div className="pointer-events-none absolute -top-32 left-1/2 -z-0 size-[480px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 -z-0 size-[360px] rounded-full bg-teal-500/10 blur-3xl" />

        <Banner />

        <div className="relative z-10 w-full max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <HeartPulse className="size-3.5" />
            CareSync Health Platform
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            One platform,{" "}
            <span className="text-gradient-brand">three care portals</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Role-based workspaces for CareSync administrators, doctors, and
            patients. Choose a portal below to explore.
          </p>

          {/* <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
          {dashboards.map((dashboard) => {
            const Icon = dashboard.icon;
            return (
              <Link
                key={dashboard.href}
                href={dashboard.href}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-lg"
              >
                <span
                  className={`flex size-11 items-center justify-center rounded-xl bg-gradient-to-br ${dashboard.accent} text-white shadow-sm`}
                >
                  <Icon className="size-5" />
                </span>
                <h2 className="mt-4 text-base font-semibold">
                  {dashboard.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {dashboard.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Open dashboard
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div> */}

          {/* <Link
          href="/dashboard"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <LayoutDashboard className="size-4" />
          Or jump straight into the workspace
        </Link> */}
        </div>
      </div>

      <DepartmentSection />
      <FeaturedSpecialistsSection />
    </>
  );
}
