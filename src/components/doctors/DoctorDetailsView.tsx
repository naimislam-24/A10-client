"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  RefreshCw,
  Stethoscope,
} from "lucide-react";

import { BookingPanel } from "@/components/doctors/BookingPanel";
import { ClinicalBioCard } from "@/components/doctors/ClinicalBioCard";
import { DoctorProfileCard } from "@/components/doctors/DoctorProfileCard";
import { PatientReviewsCard } from "@/components/doctors/PatientReviewsCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/use-async-data";
import { doctorService } from "@/services/doctor.service";
import type { PublicDoctorDetailData } from "@/types/doctor";

function DetailsLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading specialist profile"
      className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <Skeleton className="h-5 w-44 rounded-lg" />
      <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:items-start">
        <div className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <Skeleton className="size-24 shrink-0 rounded-2xl sm:size-28" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <Skeleton className="h-7 w-2/3 rounded-lg" />
                <Skeleton className="h-4 w-1/2 rounded-lg" />
                <Skeleton className="h-4 w-40 rounded-lg" />
              </div>
            </div>
            <div className="mt-6 grid gap-3 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-16 rounded-xl" />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <Skeleton className="h-6 w-64 max-w-full rounded-lg" />
            <div className="mt-5 space-y-3">
              <Skeleton className="h-4 w-full rounded-lg" />
              <Skeleton className="h-4 w-11/12 rounded-lg" />
              <Skeleton className="h-4 w-4/5 rounded-lg" />
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-7 w-28 rounded-full" />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <Skeleton className="h-6 w-52 rounded-lg" />
            <Skeleton className="mt-5 h-24 w-full rounded-xl" />
          </div>
        </div>

        <div className="min-w-0">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-44 rounded-lg" />
                  <Skeleton className="h-3 w-28 rounded-lg" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="ml-auto h-3 w-20 rounded-lg" />
                <Skeleton className="h-6 w-24 rounded-lg" />
              </div>
            </div>
            <Skeleton className="mt-6 h-4 w-52 rounded-lg" />
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-[104px] rounded-xl" />
              ))}
            </div>
            <Skeleton className="mt-5 h-11 w-full rounded-xl" />
            <Skeleton className="mt-4 h-24 w-full rounded-xl" />
            <Skeleton className="mt-3 h-24 w-full rounded-xl" />
            <Skeleton className="mt-4 h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function DoctorDetailsLoading() {
  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <DetailsLoadingSkeleton />
    </div>
  );
}

function BackToSpecialists() {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <Link
        href="/find-specialists"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-[#0F766E] focus-visible:ring-3 focus-visible:ring-[#0F766E]/25 focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Find Specialists
      </Link>
    </nav>
  );
}

export function DoctorDetailsView({ doctorId }: { doctorId: string }) {
  const loadDoctor = useCallback(() => {
    if (!doctorId) return Promise.reject(new Error("Doctor not found"));

    return doctorService
      .getPublicDoctor(doctorId)
      .then((response) => response.data);
  }, [doctorId]);

  const { data, isLoading, error, reload } =
    useAsyncData<PublicDoctorDetailData>(
      loadDoctor,
      "We couldn't load this specialist's profile right now.",
    );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F7F6]">
        <DetailsLoadingSkeleton />
      </div>
    );
  }

  if (error || !data?.doctor) {
    const notFound = Boolean(error?.toLowerCase().includes("doctor not found"));
    const message =
      error ||
      "This specialist profile is unavailable. They may have been removed or suspended.";

    return (
      <div className="min-h-screen bg-[#F4F7F6]">
        <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center sm:py-24">
          <div className="w-full rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.35)] sm:p-8">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              {notFound ? (
                <Stethoscope aria-hidden="true" className="size-7" />
              ) : (
                <AlertCircle aria-hidden="true" className="size-7" />
              )}
            </span>
            <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
              {notFound
                ? "Specialist not found"
                : "Couldn't load this specialist"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed break-words text-slate-500">
              {notFound
                ? "This doctor profile does not exist or is no longer listed on CareSync."
                : message}
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/find-specialists"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B5F58] focus-visible:ring-3 focus-visible:ring-[#0F766E]/30 focus-visible:outline-none sm:w-auto"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back to specialists
              </Link>
              {doctorId && !notFound && (
                <button
                  type="button"
                  onClick={reload}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-[#0F766E]/20 focus-visible:outline-none sm:w-auto"
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                  Try again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { doctor, reviews } = data;

  return (
    <div className="min-h-screen bg-[#F4F7F6]">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex min-w-0 items-center gap-2">
          <BackToSpecialists />
          <ChevronRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-slate-300"
          />
          <span className="min-w-0 truncate text-sm font-medium text-slate-500">
            {doctor.name}
          </span>
        </div>

        <div className="mt-5 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:items-start xl:gap-7">
          <div className="min-w-0 space-y-6">
            <DoctorProfileCard doctor={doctor} />
            <ClinicalBioCard doctor={doctor} />
            <PatientReviewsCard reviews={reviews} rating={doctor.rating} />
          </div>

          <div className="min-w-0 lg:sticky lg:top-24">
            <BookingPanel doctor={doctor} />
          </div>
        </div>
      </div>
    </div>
  );
}
