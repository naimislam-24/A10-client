"use client";

import { useCallback, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarClock,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Video,
  X,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/use-async-data";
import { formatTaka } from "@/lib/booking-format";
import {
  formatAppointmentDateShort,
  formatTimeRange,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { departmentService } from "@/services/department.service";
import { doctorService } from "@/services/doctor.service";
import type { PublicDoctor } from "@/types/doctor";

const DOCTOR_GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";

function buildListingUrl(params: { department?: string; search?: string }) {
  const query = new URLSearchParams();

  if (params.department?.trim()) {
    query.set("department", params.department.trim());
  }

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const queryString = query.toString();

  return queryString ? `/find-specialists?${queryString}` : "/find-specialists";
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
 * Reads the `department` / `search` URL filters and remounts the results view
 * when they change, so each filter selection starts from a clean loading state.
 */
export function SpecialistDirectory() {
  const searchParams = useSearchParams();
  const department = searchParams.get("department")?.trim() ?? "";
  const search = searchParams.get("search")?.trim() ?? "";
  const resultsKey = `${department.toLowerCase()}|${search.toLowerCase()}`;

  return (
    <SpecialistDirectoryView
      key={resultsKey}
      department={department}
      search={search}
    />
  );
}

function SpecialistDirectoryView({
  department,
  search,
}: {
  department: string;
  search: string;
}) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(search);

  const loadDepartments = useCallback(
    () => departmentService.getDepartments(),
    [],
  );

  const {
    data: departmentsData,
    isLoading: departmentsLoading,
    error: departmentsError,
  } = useAsyncData(loadDepartments, "Unable to load departments right now.");

  const departments = departmentsData?.data.departments ?? [];

  const loadDoctors = useCallback(
    () =>
      doctorService.getPublicDoctors({
        department: department || undefined,
        search: search || undefined,
        verifiedOnly: true,
      }),
    [department, search],
  );

  const {
    data: doctorsData,
    isLoading: doctorsLoading,
    error: doctorsError,
    reload: reloadDoctors,
  } = useAsyncData(loadDoctors, "Unable to load specialists right now.");

  const doctors = doctorsData?.data.doctors ?? [];
  const hasFilters = Boolean(department || search);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(
      buildListingUrl({ department, search: searchInput }),
      { scroll: false },
    );
  };

  const clearSearch = () => {
    setSearchInput("");
    router.push(buildListingUrl({ department }), { scroll: false });
  };

  return (
    <section
      aria-labelledby="specialists-heading"
      className="relative overflow-hidden bg-secondary/30 py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 size-80 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              Verified Specialists
            </span>

            <h1
              id="specialists-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {department
                ? `${department} Specialists`
                : "Find the right specialist for your care"}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {department
                ? `Explore verified doctors available in ${department}.`
                : "Browse verified CareSync doctors by department, clinic, or name."}
            </p>
          </div>

          <Link
            href="/departments"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground shadow-sm transition-all duration-200 hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 md:self-auto"
          >
            All Departments
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Filters */}
        <div className="mt-9 flex flex-col gap-4">
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="flex max-w-2xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm sm:flex-row sm:items-center"
          >
            <label className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2">
              <Search
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <span className="sr-only">Search specialists</span>
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search doctor, clinic, or department..."
                className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              )}
            </label>

            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              Search
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            {departmentsLoading ? (
              <>
                {["a", "b", "c", "d", "e", "f"].map((key) => (
                  <Skeleton key={key} className="h-8 w-24 rounded-full" />
                ))}
              </>
            ) : departmentsError ? (
              <span className="text-xs text-muted-foreground">
                Department filters are unavailable right now.
              </span>
            ) : (
              <>
                <Link
                  href={buildListingUrl({ search })}
                  aria-current={!department ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors",
                    !department
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                  )}
                >
                  All Departments
                </Link>

                {departments.map((item) => {
                  const active =
                    department.toLowerCase() === item.name.toLowerCase();

                  return (
                    <Link
                      key={item.slug || item.name}
                      href={buildListingUrl({
                        department: item.name,
                        search,
                      })}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                      )}
                    >
                      {item.name}
                      <span
                        className={cn(
                          "text-[10px] font-bold",
                          active
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground/70",
                        )}
                      >
                        {item.verifiedDoctors}
                      </span>
                    </Link>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Results summary */}
        <div className="mt-10 flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              {department ? `${department} Doctors` : "Available Specialists"}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {doctorsLoading
                ? "Finding verified specialists..."
                : doctorsError
                  ? "Specialists could not be loaded."
                  : `${doctors.length} verified ${
                      doctors.length === 1 ? "specialist" : "specialists"
                    }${department ? ` in ${department}` : ""}${
                      search ? ` matching “${search}”` : ""
                    }`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasFilters && (
              <Link
                href="/find-specialists"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Clear filters
              </Link>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
              Approved doctors only
            </span>
          </div>
        </div>

        {/* Loading state */}
        {doctorsLoading && (
          <div
            className={cn(DOCTOR_GRID_CLASS, "mt-6")}
            aria-busy="true"
            aria-label="Loading specialists"
          >
            {["a", "b", "c", "d", "e", "f"].map((key) => (
              <DoctorCardSkeleton key={key} />
            ))}
          </div>
        )}

        {/* Error state */}
        {!doctorsLoading && doctorsError && (
          <div
            role="alert"
            className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-6 py-12 text-center shadow-sm"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              Couldn&apos;t load specialists
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {doctorsError}
            </p>
            <button
              type="button"
              onClick={reloadDoctors}
              className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!doctorsLoading && !doctorsError && doctors.length === 0 && (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Stethoscope aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              {department
                ? `No verified specialists in ${department} yet`
                : search
                  ? "No verified specialists match your search"
                  : "No verified specialists available yet"}
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {department
                ? "Verified doctors for this department will appear here once they are approved. Try another department or browse all specialists."
                : search
                  ? "Try a different name, clinic, or department, or clear your search to see every verified doctor."
                  : "Approved doctors will appear here as soon as they join CareSync."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {hasFilters && (
                <Link
                  href="/find-specialists"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  View all specialists
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              )}
              <Link
                href="/departments"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Building2 aria-hidden="true" className="size-4" />
                Browse departments
              </Link>
            </div>
          </div>
        )}

        {/* Verified doctor cards */}
        {!doctorsLoading && !doctorsError && doctors.length > 0 && (
          <div className={cn(DOCTOR_GRID_CLASS, "mt-6")}>
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Loading placeholder that mirrors the vertical DoctorCard proportions. */
function DoctorCardSkeleton() {
  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,37,40,0.04)]">
      <Skeleton className="h-64 w-full shrink-0 rounded-none" />

      <div className="flex flex-1 flex-col p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="mt-2 h-4 w-1/2" />
        <Skeleton className="mt-3.5 h-4 w-2/5" />
        <div className="mt-3.5 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="mt-4 flex gap-1.5">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-11 w-full rounded-xl" />
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 px-5 py-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-11 w-28 rounded-xl" />
      </div>
    </div>
  );
}

function DoctorCard({ doctor }: { doctor: PublicDoctor }) {
  const [imageFailed, setImageFailed] = useState(false);

  const specialty = (
    doctor.department ||
    doctor.specialty ||
    "Specialist"
  ).trim();
  const title = (
    doctor.specialtyTitle ||
    doctor.department ||
    doctor.specialty ||
    ""
  ).trim();
  const clinic = (doctor.clinic || doctor.hospitalAffiliation || "").trim();
  const city = (doctor.city || "").trim();
  const experienceYears =
    typeof doctor.experienceYears === "number" &&
    Number.isFinite(doctor.experienceYears)
      ? doctor.experienceYears
      : null;
  const isVerified =
    doctor.verificationStatus === "approved" ||
    doctor.verifiedSpecialist === true ||
    doctor.verified === true;
  const modes = doctor.consultationModes ?? [];
  const nextSlot = doctor.nextAvailableSlot ?? null;
  const rating =
    typeof doctor.rating === "number" && Number.isFinite(doctor.rating)
      ? doctor.rating
      : null;
  const reviewCount = doctor.reviewCount ?? 0;
  const hasImage = Boolean(doctor.image) && !imageFailed;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,37,40,0.04),0_10px_28px_-24px_rgba(8,89,92,0.35)] transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_38px_-20px_rgba(8,89,92,0.32)]">
      {/* Large profile photo with overlay badges */}
      <div className="relative h-64 w-full shrink-0 overflow-hidden bg-secondary">
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote upload hosts are not configured for next/image
          <img
            src={doctor.image ?? ""}
            alt={`${doctor.name} profile photo`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div
            role="img"
            aria-label={`${doctor.name} profile photo placeholder`}
            className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-secondary"
          >
            <span className="flex size-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold tracking-wide text-primary ring-4 ring-primary/5">
              {getInitials(doctor.name)}
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              CareSync Specialist
            </span>
          </div>
        )}

        {/* Specialization + Verified badges, pinned to the top-left of the photo */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-1.5">
          <span className="inline-flex max-w-full items-center overflow-hidden rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold leading-none text-[#0F766E] shadow-sm ring-1 ring-black/5 backdrop-blur-sm">
            <span className="truncate">{specialty}</span>
          </span>

          {isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-700/95 px-2.5 py-1 text-[11px] font-semibold leading-none text-white shadow-sm ring-1 ring-white/25 backdrop-blur-sm">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Verified
            </span>
          )}
        </div>
      </div>

      {/* Doctor information */}
      <div className="flex flex-1 flex-col p-5">
        <div className="min-w-0">
          <h3
            title={doctor.name}
            className="line-clamp-2 break-words text-lg font-bold leading-snug tracking-tight text-foreground"
          >
            {doctor.name}
          </h3>
          <p
            title={title || undefined}
            className="mt-1 line-clamp-1 text-sm text-muted-foreground"
          >
            {title || "Specialist"}
          </p>
        </div>

        {/* Rating, review count and experience */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
          {rating !== null ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <Star
                aria-hidden="true"
                className="size-4 fill-amber-400 text-amber-400"
              />
              {rating.toFixed(1)}
              {reviewCount > 0 && (
                <span className="font-normal text-muted-foreground">
                  ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </span>
              )}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Star
                aria-hidden="true"
                className="size-4 text-muted-foreground/40"
              />
              No ratings yet
            </span>
          )}

          {experienceYears !== null && (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Briefcase
                aria-hidden="true"
                className="size-3.5 shrink-0 text-primary"
              />
              {experienceYears}{" "}
              {experienceYears === 1 ? "year" : "years"} experience
            </span>
          )}
        </div>

        {/* Clinic / hospital and location */}
        {(clinic || city) && (
          <div className="mt-3.5 space-y-1.5 text-sm leading-5 text-muted-foreground">
            {clinic && (
              <p title={clinic} className="flex min-w-0 items-start gap-2">
                <Building2
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <span className="min-w-0 truncate">{clinic}</span>
              </p>
            )}

            {city && (
              <p title={city} className="flex min-w-0 items-start gap-2">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <span className="min-w-0 truncate">{city}</span>
              </p>
            )}
          </div>
        )}

        {/* Consultation modes */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {modes.length > 0 ? (
            modes.map((mode) => {
              const isOnline = String(mode).toLowerCase() === "online";
              const Icon = isOnline ? Video : Building2;

              return (
                <span
                  key={mode}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
                    isOnline
                      ? "bg-primary/10 text-primary ring-primary/20"
                      : "bg-muted text-foreground/80 ring-border",
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {mode}
                </span>
              );
            })
          ) : (
            <span className="text-xs text-muted-foreground">
              Consultation mode not listed yet
            </span>
          )}
        </div>

        {/* Next availability */}
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-primary/5 px-3 py-2.5 text-xs text-muted-foreground">
          <CalendarClock
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          {nextSlot ? (
            <div className="min-w-0 leading-relaxed">
              <p>
                Next available:{" "}
                <span className="font-semibold text-foreground">
                  {formatAppointmentDateShort(nextSlot.date)}
                </span>
              </p>
              {(nextSlot.startTime || nextSlot.mode) && (
                <p className="mt-0.5">
                  {[
                    nextSlot.startTime
                      ? formatTimeRange(nextSlot.startTime, nextSlot.endTime)
                      : "",
                    nextSlot.mode ?? "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>
          ) : (
            <span className="min-w-0 leading-relaxed">
              No upcoming availability right now
            </span>
          )}
        </div>
      </div>

      {/* Consultation fee + booking footer */}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 px-5 py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Consultation Fee
          </p>
          <p className="mt-0.5 truncate text-lg font-bold leading-tight text-primary">
            {formatTaka(doctor.consultationFee, "Fee not listed")}
          </p>
        </div>

        <Link
          href={`/doctors/${doctor.id}`}
          aria-label={`View details and book an appointment with ${doctor.name}`}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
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

/** Suspense fallback shown while the URL-driven directory boots. */
export function SpecialistDirectoryFallback() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading specialist directory"
      className="relative overflow-hidden bg-secondary/30 py-16 sm:py-20 lg:py-24"
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="mt-4 h-10 w-full max-w-xl" />
        <Skeleton className="mt-3 h-5 w-full max-w-lg" />
        <Skeleton className="mt-9 h-14 w-full max-w-2xl rounded-2xl" />
        <div className="mt-5 flex flex-wrap gap-2">
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <Skeleton key={key} className="h-8 w-24 rounded-full" />
          ))}
        </div>
        <div className={cn(DOCTOR_GRID_CLASS, "mt-10")}>
          {["a", "b", "c", "d", "e", "f"].map((key) => (
            <DoctorCardSkeleton key={key} />
          ))}
        </div>
      </div>
    </section>
  );
}
