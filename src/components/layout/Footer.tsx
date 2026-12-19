import Link from "next/link";
import {
  AtSign,
  Globe,
  HeartPulse,
  MessageCircle,
  Rss,
} from "lucide-react";
import { CareSyncLogo } from "@/components/layout/CareSyncLogo";

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/find-specialists" },
  { label: "Clinics & Departments", href: "/departments" },
  { label: "About CareSync", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const patientLinks = [
  { label: "AI Health Assistant", href: "/ai-assistant" },
  { label: "My Profile", href: "/profile" },
  { label: "My Appointments", href: "/dashboard/patient/appointments" },
  { label: "Cancel Appointment", href: "/dashboard/patient/cancel-appointment" },
  { label: "Payment History", href: "/dashboard/patient/payment-history" },
];

const portalLinks = [
  { label: "Doctor Portal", href: "/dashboard/doctor/analytics" },
  { label: "Manage Schedule", href: "/dashboard/doctor/schedule" },
  { label: "Patient Queue", href: "/dashboard/doctor/patients" },
  { label: "Admin Analytics", href: "/dashboard/admin/analytics" },
  { label: "Doctor Verification", href: "/dashboard/admin/doctorverification" },
];

const socialLinks = [
  { label: "CareSync on LinkedIn", href: "https://www.linkedin.com", icon: Globe },
  { label: "CareSync on X", href: "https://x.com", icon: AtSign },
  { label: "CareSync community", href: "https://www.facebook.com", icon: MessageCircle },
  { label: "CareSync updates", href: "https://www.instagram.com", icon: Rss },
];

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <CareSyncLogo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              CareSync connects patients with verified specialists through
              seamless telehealth booking, secure records, and thoughtful care
              coordination.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <FooterColumn title="Explore" links={exploreLinks} />
          <FooterColumn title="For Patients" links={patientLinks} />
          <FooterColumn title="Portals" links={portalLinks} />
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© CareSync Health Technologies. All rights reserved.</p>
          <p className="flex items-start gap-2 sm:max-w-md sm:text-right">
            <HeartPulse className="mt-0.5 size-3.5 shrink-0 text-primary" />
            CareSync is not a substitute for emergency medical care. Call your
            local emergency number for urgent health concerns.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
