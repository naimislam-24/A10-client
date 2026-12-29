import { HeartPulse } from "lucide-react";
import Banner from "@/components/homepage/Banner";
import HowItWorksSection from "@/components/homepage/HowItWorksSection";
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
      <div className="relative flex min-h-[calc(100vh-4rem)] flex-1 flex-col items-center justify-center overflow-hidden bg-brand-soft px-4">
        <div className="pointer-events-none absolute -top-32 left-1/2 -z-0 size-[480px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 -z-0 size-[360px] rounded-full bg-teal-500/10 blur-3xl" />

        <Banner />
      </div>

      <DepartmentSection />
      <FeaturedSpecialistsSection />
      <HowItWorksSection />
    </>
  );
}
