"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";

import {
  FeaturedDoctorCard,
  FeaturedDoctorCardSkeleton,
} from "@/components/homepage/FeaturedDoctorCard";
import { useFeaturedDoctors } from "@/hooks/use-featured-doctors";
import { cn } from "@/lib/utils";

const FEATURED_DOCTOR_LIMIT = 6;
const GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const SKELETON_KEYS = ["one", "two", "three", "four", "five", "six"];

/**
 * Homepage "Featured Medical Specialists" section. Shows up to six approved,
 * verified doctors returned by `GET /api/featured-doctors` (highest-rated
 * doctors first, unrated doctors after them), along with loading, empty and
 * error states. Styling matches the homepage's token-based palette so light
 * and dark modes stay consistent with the rest of the page.
 */
export default function FeaturedSpecialistsSection() {
  const { data, isLoading, error, reload } = useFeaturedDoctors();

  const doctors = (data?.data.doctors ?? []).slice(0, FEATURED_DOCTOR_LIMIT);

  useEffect(() => {
    if (!error) return;

    toast.error("Couldn't load featured specialists", {
      id: "featured-specialists-error",
      description: error,
    });
  }, [error]);

  const hasDoctors = !isLoading && !error && doctors.length > 0;
  const isEmpty = !isLoading && !error && doctors.length === 0;

  return (
    <section
      id="featured-specialists"
      aria-labelledby="featured-specialists-heading"
      className="relative w-full scroll-mt-20 overflow-hidden border-t border-border/60 bg-secondary/30 py-14 sm:py-16 lg:py-20"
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
        {/* Section header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-accent-foreground">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Approved &amp; Verified Doctors
            </span>

            <h2
              id="featured-specialists-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Featured Medical Specialists
            </h2>

            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore approved, verified specialists from CareSync —
              highest-rated doctors first, with real consultation fees and
              clinic details.
            </p>
          </div>

          <Link
            href="/find-specialists"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 md:self-auto"
          >
            View All Specialists
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div
            className={cn(GRID_CLASS, "mt-8")}
            aria-busy="true"
            aria-label="Loading featured specialists"
          >
            {SKELETON_KEYS.map((key) => (
              <FeaturedDoctorCardSkeleton key={key} />
            ))}
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-6 py-10 text-center shadow-sm"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              Couldn&apos;t load featured specialists
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {error}
            </p>
            <button
              type="button"
              onClick={reload}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {isEmpty && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Stethoscope aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              No verified specialists available yet
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Approved doctors appear here automatically once they are verified
              by CareSync. In the meantime, you can browse the specialist
              directory.
            </p>
            <Link
              href="/find-specialists"
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              Browse all specialists
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        )}

        {/* Featured doctors grid (max 6: 3 per row on desktop, 2 on tablet, 1 on mobile) */}
        {hasDoctors && (
          <div className={cn(GRID_CLASS, "mt-8")}>
            {doctors.map((doctor) => (
              <FeaturedDoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
