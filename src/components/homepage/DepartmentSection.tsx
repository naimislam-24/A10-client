"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  RefreshCw,
} from "lucide-react";

import {
  DepartmentCard,
  DepartmentCardSkeleton,
} from "@/components/departments/DepartmentCard";
import { useDepartments } from "@/hooks/use-departments";
import { FEATURED_DEPARTMENTS } from "@/lib/departments";
import { cn } from "@/lib/utils";
import type { DepartmentSummary } from "@/types/department";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5";

export default function DepartmentSection() {
  const { data, isLoading, error, reload } = useDepartments();

  // Show exactly the six featured departments, in the same order as the
  // design, with the live verified-doctor counts returned by the API.
  const departments = useMemo(() => {
    const byName = new Map<string, DepartmentSummary>(
      (data?.data.departments ?? []).map((department) => [
        department.name.trim().toLowerCase(),
        department,
      ]),
    );

    return FEATURED_DEPARTMENTS.flatMap((meta) => {
      const department = byName.get(meta.name.toLowerCase());
      return department ? [department] : [];
    });
  }, [data]);

  const hasNoDepartments =
    !isLoading && !error && departments.length === 0;

  return (
    <section
      id="departments"
      aria-labelledby="departments-heading"
      className="relative w-full overflow-hidden border-t border-border/60 bg-secondary/30 py-14 sm:py-16 lg:py-20"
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
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold text-accent-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-primary"
              />
              Medical Specialties
            </span>

            <h2
              id="departments-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Browse by Department
            </h2>

            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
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

        {isLoading && (
          <div
            className={cn(GRID_CLASS, "mt-8")}
            aria-busy="true"
            aria-label="Loading departments"
          >
            {FEATURED_DEPARTMENTS.map((department) => (
              <DepartmentCardSkeleton
                key={department.slug}
                variant="compact"
              />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-6 py-10 text-center shadow-sm"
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

        {hasNoDepartments && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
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

        {!isLoading && !error && departments.length > 0 && (
          <div className={cn(GRID_CLASS, "mt-8")}>
            {departments.map((department) => (
              <DepartmentCard
                key={department.slug || department.name}
                department={department}
                variant="compact"
                headingLevel="h3"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
