"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Star,
} from "lucide-react";

import { formatTaka } from "@/lib/booking-format";
import { cn } from "@/lib/utils";
import type { RecommendedDoctor } from "@/types/chat";

interface RecommendedDoctorsProps {
  doctors: RecommendedDoctor[];
  departments: string[];
}

function getInitials(name: string) {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  return (
    parts.map((part) => part[0]?.toUpperCase()).join("") ||
    name.slice(0, 2).toUpperCase()
  );
}

/**
 * Real CareSync doctors the assistant matched to its answer. Every card links
 * to the existing `/doctors/[doctorId]` profile page; nothing here is mocked
 * and unapproved doctors never reach this component (the backend filters them).
 */
export function RecommendedDoctors({
  doctors,
  departments,
}: RecommendedDoctorsProps) {
  const hasDepartments = departments.length > 0;

  if (!hasDepartments) return null;

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {doctors.length > 0 ? "Recommended specialists" : "Department"}
        </span>

        {departments.map((department) => (
          <span
            key={department}
            className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary"
          >
            {department}
          </span>
        ))}
      </div>

      {doctors.length === 0 ? (
        <div className="flex flex-col gap-1.5 rounded-xl border border-dashed border-border bg-muted/30 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            No verified CareSync doctors are listed in{" "}
            <span className="font-semibold text-foreground">
              {departments.join(", ")}
            </span>{" "}
            right now.
          </span>

          <Link
            href="/find-specialists"
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline"
          >
            Browse all specialists
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {doctors.map((doctor) => (
            <li key={doctor.id} className="min-w-0">
              <DoctorMiniCard doctor={doctor} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DoctorMiniCard({ doctor }: { doctor: RecommendedDoctor }) {
  const specialty = (
    doctor.department ||
    doctor.specialty ||
    doctor.specialtyTitle ||
    "Specialist"
  ).trim();
  const experienceYears =
    typeof doctor.experienceYears === "number" &&
    Number.isFinite(doctor.experienceYears)
      ? doctor.experienceYears
      : null;

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-xl border border-border bg-background/70 p-3 transition-colors hover:border-primary/40">
      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
        >
          {getInitials(doctor.name)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <h4 className="truncate text-sm font-bold text-foreground">
              {doctor.name}
            </h4>

            {doctor.verified && (
              <BadgeCheck
                aria-label="Verified CareSync doctor"
                className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
            )}
          </div>

          <p className="truncate text-xs text-muted-foreground">{specialty}</p>

          {doctor.qualifications.length > 0 && (
            <p className="mt-1 truncate text-[11px] text-muted-foreground/90">
              {doctor.qualifications.join(" · ")}
            </p>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        {doctor.rating !== null ? (
          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
            <Star
              aria-hidden="true"
              className="size-3.5 fill-amber-400 text-amber-400"
            />
            {doctor.rating.toFixed(1)}
            {doctor.reviewCount > 0 && (
              <span className="font-normal text-muted-foreground">
                ({doctor.reviewCount})
              </span>
            )}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="size-3.5 text-muted-foreground/40" />
            No ratings yet
          </span>
        )}

        {experienceYears !== null && (
          <span className="inline-flex items-center gap-1">
            <Briefcase aria-hidden="true" className="size-3.5 text-primary" />
            {experienceYears} {experienceYears === 1 ? "yr" : "yrs"}
          </span>
        )}
      </div>

      {(doctor.clinic || doctor.city) && (
        <div className="mt-1.5 flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
          <Building2 aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {[doctor.clinic, doctor.city].filter(Boolean).join(" · ")}
          </span>
        </div>
      )}

      <div className="mt-auto flex items-end justify-between gap-2 border-t border-border/70 pt-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Consultation fee
          </p>
          <p className="truncate text-sm font-bold text-primary">
            {formatTaka(doctor.consultationFee)}
          </p>
        </div>

        <Link
          href={`/doctors/${doctor.id}`}
          aria-label={`View ${doctor.name}'s profile`}
          className={cn(
            "inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
            "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
          )}
        >
          View Profile
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
