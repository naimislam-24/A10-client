"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  MapPin,
  Star,
  Stethoscope,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { formatTaka } from "@/lib/booking-format";
import { cn } from "@/lib/utils";
import type { FeaturedDoctor } from "@/types/doctor";

/** Fixed banner height so every featured card shows an identical image box. */
export const FEATURED_DOCTOR_IMAGE_HEIGHT = "h-[152px]";

const CARD_CLASS =
  "group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,37,40,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_18px_38px_-16px_rgba(8,89,92,0.28)]";

const FOOTER_CLASS =
  "flex min-h-[72px] items-center justify-between gap-3 border-t border-border/70 px-4 py-3";

interface FeaturedDoctorCardProps {
  doctor: FeaturedDoctor;
}

/**
 * Homepage featured-specialist card: a large full-width rectangular doctor
 * photo with overlay badges on top, the doctor's real details below, and a
 * consultation-fee footer with a link to the doctor details / booking page.
 * Uses the same theme tokens as the homepage doctor and department cards so
 * light and dark modes stay visually consistent.
 */
export function FeaturedDoctorCard({ doctor }: FeaturedDoctorCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const specialty = (doctor.department || doctor.specialty || "").trim();
  const clinic = (doctor.clinic || doctor.hospitalAffiliation || "").trim();
  const city = (doctor.city || "").trim();
  const normalize = (value: string) => value.trim().toLowerCase();
  // `specialtyTitle` sometimes repeats the department/city/clinic in older
  // records; only show it as a separate subtitle when it adds real info.
  const rawTitle = (doctor.specialtyTitle || "").trim();
  const redundantTitles = [specialty, doctor.specialty, city, clinic]
    .map((value) => normalize(value || ""))
    .filter(Boolean);
  const title = rawTitle && !redundantTitles.includes(normalize(rawTitle))
    ? rawTitle
    : "";
  // A clinic whose name is identical to the city would just repeat the
  // location line, so drop it in that case.
  const showClinic = Boolean(clinic) && normalize(clinic) !== normalize(city);
  const experienceYears =
    typeof doctor.experienceYears === "number" &&
    Number.isFinite(doctor.experienceYears)
      ? doctor.experienceYears
      : null;
  const rating =
    typeof doctor.rating === "number" && Number.isFinite(doctor.rating)
      ? doctor.rating
      : null;
  const reviewCount =
    typeof doctor.reviewCount === "number" && Number.isFinite(doctor.reviewCount)
      ? doctor.reviewCount
      : 0;
  const isVerified =
    doctor.verified === true ||
    doctor.verificationStatus === "approved" ||
    doctor.verifiedSpecialist === true;
  const hasImage = Boolean(doctor.image) && !imageFailed;

  const hasMeta = Boolean(city) || experienceYears !== null;
  const reviewLabel = `${reviewCount} ${
    reviewCount === 1 ? "patient review" : "patient reviews"
  }`;

  return (
    <article className={CARD_CLASS}>
      {/* Large full-width rectangular doctor image */}
      <div
        className={cn(
          "relative w-full shrink-0 overflow-hidden bg-secondary",
          FEATURED_DOCTOR_IMAGE_HEIGHT,
        )}
      >
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote upload hosts are not configured for next/image
          <img
            src={doctor.image ?? ""}
            alt={`${doctor.name} profile photo`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-[center_top]"
          />
        ) : (
          <div
            role="img"
            aria-label={`${doctor.name} profile photo placeholder`}
            className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-primary/15 via-primary/10 to-primary/5"
          >
            <Stethoscope
              aria-hidden="true"
              className="size-9 text-primary/55"
            />
            <span className="text-[11px] font-medium text-primary/70">
              CareSync Specialist
            </span>
          </div>
        )}

        {/* Overlay badges, pinned to the top-left inside the image area */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex max-w-[calc(100%-1.25rem)] flex-wrap items-center gap-1.5">
          <span className="inline-flex max-w-full items-center overflow-hidden rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-semibold leading-none text-primary shadow-sm ring-1 ring-border/60 backdrop-blur-sm">
            <span className="truncate">
              {specialty || "Medical Specialist"}
            </span>
          </span>

          {isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/95 px-2.5 py-1 text-[11px] font-semibold leading-none text-success-foreground shadow-sm ring-1 ring-success-foreground/25 backdrop-blur-sm">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Verified
            </span>
          )}
        </div>
      </div>

      {/* Doctor information */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3
            title={doctor.name}
            className="min-w-0 line-clamp-2 break-words text-base font-bold leading-snug text-foreground"
          >
            {doctor.name}
          </h3>

          {rating !== null && (
            <span
              title={`${rating.toFixed(1)} average rating from ${reviewLabel}`}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-bold leading-snug text-foreground"
            >
              <Star
                aria-hidden="true"
                className="size-4 fill-amber-400 text-amber-400"
              />
              {rating.toFixed(1)}
              <span className="text-xs font-normal text-muted-foreground">
                ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
              </span>
            </span>
          )}
        </div>

        {title && (
          <p title={title} className="mt-1 truncate text-sm text-muted-foreground">
            {title}
          </p>
        )}

        {(showClinic || hasMeta) && (
          <div className="mt-3.5 space-y-1.5 text-sm leading-5 text-muted-foreground">
            {showClinic && (
              <p className="flex min-w-0 items-start gap-2" title={clinic}>
                <Building2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <span className="min-w-0 truncate">{clinic}</span>
              </p>
            )}

            {hasMeta && (
              <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
                {city && (
                  <>
                    <MapPin
                      aria-hidden="true"
                      className="size-4 shrink-0 text-primary"
                    />
                    <span className="min-w-0 break-words">{city}</span>
                  </>
                )}

                {city && experienceYears !== null && (
                  <span aria-hidden="true" className="text-border">
                    •
                  </span>
                )}

                {experienceYears !== null && (
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Briefcase
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-primary"
                    />
                    {experienceYears}{" "}
                    {experienceYears === 1 ? "yr" : "yrs"} exp
                  </span>
                )}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Consultation fee footer */}
      <div className={FOOTER_CLASS}>
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Consultation Fee
          </p>
          <p className="mt-0.5 truncate text-base font-bold leading-tight text-primary">
            {formatTaka(doctor.consultationFee, "Not listed")}
          </p>
        </div>

        <Link
          href={`/doctors/${encodeURIComponent(doctor.id)}`}
          aria-label={`View details and book an appointment with ${doctor.name}`}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 active:bg-primary/80"
        >
          View &amp; Book
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

/** Loading placeholder that mirrors the featured doctor card proportions. */
export function FeaturedDoctorCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,37,40,0.04)]"
    >
      <Skeleton
        className={cn(
          "w-full shrink-0 rounded-none bg-muted",
          FEATURED_DOCTOR_IMAGE_HEIGHT,
        )}
      />

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-5 w-1/2 rounded-md bg-muted" />
          <Skeleton className="h-5 w-20 rounded-md bg-muted" />
        </div>
        <Skeleton className="mt-2 h-4 w-3/5 rounded-md bg-muted" />
        <Skeleton className="mt-5 h-4 w-11/12 rounded-md bg-muted" />
        <Skeleton className="mt-2.5 h-4 w-2/3 rounded-md bg-muted" />
      </div>

      <div className={FOOTER_CLASS}>
        <div className="space-y-2">
          <Skeleton className="h-3 w-24 rounded-md bg-muted" />
          <Skeleton className="h-5 w-16 rounded-md bg-muted" />
        </div>
        <Skeleton className="h-10 w-28 rounded-xl bg-muted" />
      </div>
    </div>
  );
}
