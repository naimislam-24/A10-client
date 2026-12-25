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
 * Homepage "Featured Medical Specialists" section. Shows the six highest-rated
 * approved + verified doctors (with at least one real patient rating) returned
 * by `GET /api/featured-doctors`, along with loading, empty and error states.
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
      className="relative w-full overflow-hidden border-t border-[#E2E8F0] bg-[#F4F7F6] py-14 sm:py-16 lg:py-20 dark:border-border dark:bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 size-80 rounded-full bg-[#14B8A6]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 size-72 rounded-full bg-[#0F766E]/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0F766E]/15 bg-[#0F766E]/10 px-3 py-1 text-xs font-semibold text-[#0F766E] dark:border-[#14B8A6]/25 dark:bg-[#14B8A6]/10 dark:text-[#5EEAD4]">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Top-Rated Verified Doctors
            </span>

            <h2
              id="featured-specialists-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl dark:text-foreground"
            >
              Featured Medical Specialists
            </h2>

            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#64748B] sm:text-base dark:text-muted-foreground">
              Dynamically curated verified doctors with high patient satisfaction
              scores.
            </p>
          </div>

          <Link
            href="/find-specialists"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#0B5F58] hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F766E]/30 md:self-auto"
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
            className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 py-10 text-center shadow-sm"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#1F2937]">
              Couldn&apos;t load featured specialists
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">
              {error}
            </p>
            <button
              type="button"
              onClick={reload}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B5F58] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F766E]/30"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {isEmpty && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
              <Stethoscope aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-[#1F2937]">
              No rated verified specialists yet
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">
              Featured specialists appear here automatically once approved
              doctors receive their first patient ratings. In the meantime, you
              can browse every verified specialist on CareSync.
            </p>
            <Link
              href="/find-specialists"
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#0F766E]/20 bg-[#0F766E]/5 px-4 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#0F766E]/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F766E]/30"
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
