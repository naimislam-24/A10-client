"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  RefreshCw,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useAsyncData } from "@/hooks/use-async-data";
import { departmentHref, FEATURED_DEPARTMENTS } from "@/lib/departments";
import { cn } from "@/lib/utils";
import { departmentService } from "@/services/department.service";

const GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const CARD_CLASS =
  "flex h-full flex-col rounded-2xl border border-border bg-card p-6 text-left shadow-[0_1px_2px_rgba(16,37,40,0.04)]";

export default function Department() {
  const loadDepartments = useCallback(
    () => departmentService.getDepartments(),
    [],
  );

  const { data, isLoading, error, reload } = useAsyncData(
    loadDepartments,
    "Unable to load departments right now.",
  );

  const verifiedCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const department of data?.data.departments ?? []) {
      counts.set(department.name.trim().toLowerCase(), department.verifiedDoctors);
    }

    return counts;
  }, [data]);

  const hasNoDepartments =
    !isLoading && !error && (data?.data.departments.length ?? 0) === 0;

  return (
    <section
      id="departments"
      aria-labelledby="departments-heading"
      className="relative w-full overflow-hidden border-t border-border/60 bg-secondary/30 py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 size-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-primary"
              />
              Medical Specialties
            </span>

            <h2
              id="departments-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Browse by Department
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Select a clinical department to explore verified specialists and
              open slots.
            </p>
          </div>

          <Link
            href="/departments"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 md:self-auto"
          >
            All Departments
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div
            className={cn(GRID_CLASS, "mt-10")}
            aria-busy="true"
            aria-label="Loading departments"
          >
            {FEATURED_DEPARTMENTS.map((department) => (
              <div
                key={department.slug}
                className={cn(CARD_CLASS, "pointer-events-none")}
              >
                <div className="flex items-start justify-between gap-3">
                  <Skeleton className="size-12 rounded-xl" />
                  <Skeleton className="h-6 w-32 rounded-full" />
                </div>
                <Skeleton className="mt-5 h-6 w-32" />
                <div className="mt-3 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-3/5" />
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="size-7 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div
            role="alert"
            className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-6 py-12 text-center shadow-sm"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              Couldn&apos;t load departments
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
        {hasNoDepartments && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              No departments available yet
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              Medical departments will appear here once they are added to
              CareSync.
            </p>
          </div>
        )}

        {/* Department cards */}
        {!isLoading && !error && !hasNoDepartments && (
          <div className={cn(GRID_CLASS, "mt-10")}>
            {FEATURED_DEPARTMENTS.map((department) => {
              const Icon = department.icon;
              const verifiedDoctors =
                verifiedCounts.get(department.name.toLowerCase()) ?? 0;
              const hasVerifiedDoctors = verifiedDoctors > 0;
              const countLabel = `${verifiedDoctors} ${
                verifiedDoctors === 1 ? "Verified Doctor" : "Verified Doctors"
              }`;

              return (
                <Link
                  key={department.slug}
                  href={departmentHref(department.name)}
                  aria-label={`${department.name} — ${countLabel}`}
                  className={cn(
                    CARD_CLASS,
                    "group relative transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_18px_38px_-16px_rgba(8,89,92,0.28)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon
                        aria-hidden="true"
                        className="size-6"
                        strokeWidth={1.8}
                      />
                    </span>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                        hasVerifiedDoctors
                          ? "border-primary/15 bg-primary/5 text-primary"
                          : "border-border bg-muted/60 text-muted-foreground",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          hasVerifiedDoctors
                            ? "bg-primary"
                            : "bg-muted-foreground/50",
                        )}
                      />
                      {countLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary">
                    {department.name}
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                    {department.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                    <span className="text-sm font-semibold text-primary">
                      {hasVerifiedDoctors
                        ? "View specialists"
                        : "Explore department"}
                    </span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
