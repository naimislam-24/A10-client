import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { departmentHref, getDepartmentMeta } from "@/lib/departments";
import { cn } from "@/lib/utils";
import type { DepartmentSummary } from "@/types/department";

export type DepartmentCardVariant = "default" | "compact";

interface DepartmentCardProps {
  department: DepartmentSummary;
  /** `compact` tightens spacing for the homepage while keeping the same design. */
  variant?: DepartmentCardVariant;
  headingLevel?: "h2" | "h3";
}

const CARD_BASE_CLASS =
  "flex h-full flex-col rounded-2xl border border-border bg-card text-left shadow-[0_1px_2px_rgba(16,37,40,0.04)]";
const CARD_INTERACTION_CLASS =
  "group relative transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_18px_38px_-16px_rgba(8,89,92,0.28)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40";
const CARD_PADDING_CLASS: Record<DepartmentCardVariant, string> = {
  default: "p-6",
  compact: "p-4 sm:p-5",
};

/**
 * Shared department card used by the All Departments page and the homepage
 * "Browse by Department" section. It shows real verified-doctor counts from
 * `GET /api/departments` and links to the filtered specialists listing.
 */
export function DepartmentCard({
  department,
  variant = "default",
  headingLevel = "h2",
}: DepartmentCardProps) {
  const isCompact = variant === "compact";
  const meta = getDepartmentMeta(department.name);
  const Icon = meta.icon;
  const Heading = headingLevel;
  const hasVerifiedDoctors = department.verifiedDoctors > 0;
  const countLabel = `${department.verifiedDoctors} ${
    department.verifiedDoctors === 1
      ? "Verified Doctor"
      : "Verified Doctors"
  }`;

  return (
    <Link
      href={departmentHref(department.name)}
      aria-label={`${department.name} — ${countLabel}`}
      className={cn(
        CARD_BASE_CLASS,
        CARD_PADDING_CLASS[variant],
        CARD_INTERACTION_CLASS,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground",
            isCompact ? "size-10" : "size-12",
          )}
        >
          <Icon
            aria-hidden="true"
            className={isCompact ? "size-5" : "size-6"}
            strokeWidth={1.8}
          />
        </span>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
            isCompact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
            hasVerifiedDoctors
              ? "border-primary/15 bg-primary/5 text-primary"
              : "border-border bg-muted/60 text-muted-foreground",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              hasVerifiedDoctors ? "bg-primary" : "bg-muted-foreground/50",
            )}
          />
          {countLabel}
        </span>
      </div>

      <Heading
        className={cn(
          "font-bold tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary",
          isCompact ? "mt-4 text-base sm:text-lg" : "mt-5 text-lg",
        )}
      >
        {department.name}
      </Heading>

      <p
        className={cn(
          "flex-1 text-muted-foreground",
          isCompact
            ? "mt-1.5 text-[13px] leading-5"
            : "mt-2 text-sm leading-6",
        )}
      >
        {meta.description}
      </p>

      <div
        className={cn(
          "flex items-center justify-between border-t border-border/70",
          isCompact ? "mt-4 pt-3" : "mt-6 pt-4",
        )}
      >
        <span className="text-sm font-semibold text-primary">
          {hasVerifiedDoctors ? "View specialists" : "Explore department"}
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
}

interface DepartmentCardSkeletonProps {
  variant?: DepartmentCardVariant;
}

/** Loading placeholder that mirrors the shared department card layout. */
export function DepartmentCardSkeleton({
  variant = "default",
}: DepartmentCardSkeletonProps) {
  const isCompact = variant === "compact";

  return (
    <div
      className={cn(
        CARD_BASE_CLASS,
        CARD_PADDING_CLASS[variant],
        "pointer-events-none",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Skeleton
          className={cn("rounded-xl", isCompact ? "size-10" : "size-12")}
        />
        <Skeleton
          className={cn(
            "rounded-full",
            isCompact ? "h-5 w-28" : "h-6 w-32",
          )}
        />
      </div>
      <Skeleton
        className={cn(isCompact ? "mt-4 h-5 w-28" : "mt-5 h-6 w-32")}
      />
      <div
        className={cn(
          isCompact ? "mt-2.5 space-y-1.5" : "mt-3 space-y-2",
        )}
      >
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton
          className={cn("h-4", isCompact ? "w-1/2" : "w-3/5")}
        />
      </div>
      <div
        className={cn(
          "flex items-center justify-between border-t border-border/70",
          isCompact ? "mt-4 pt-3" : "mt-6 pt-4",
        )}
      >
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-7 rounded-full" />
      </div>
    </div>
  );
}
