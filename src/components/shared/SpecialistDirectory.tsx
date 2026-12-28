"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type {
  FocusEvent as ReactFocusEvent,
  MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";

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
import type { PublicDoctor, PublicDoctorSort } from "@/types/doctor";

const DOCTOR_GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
/** Doctors requested per page from `GET /api/doctors/public`. */
const PAGE_SIZE = 9;
/** Short pause after the last filter edit before it is applied to the URL. */
const FILTER_DEBOUNCE_MS = 400;
const CITY_LIST_ID = "specialist-location-options";

const FILTER_LABEL_CLASS = "mb-1.5 block text-xs font-semibold text-foreground";

const FILTER_CONTROL_CLASS =
  "h-10 w-full min-w-0 rounded-lg border border-border/70 bg-muted/60 px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary/50 focus-visible:bg-card focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60";

const PAGINATION_BUTTON_CLASS =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50";

/** URL-backed filters applied to the listing (page omitted = first page). */
interface AppliedFilters {
  department: string;
  search: string;
  location: string;
  minFee: string;
  maxFee: string;
  sort: PublicDoctorSort;
  page: number;
}

type FeeValidation =
  | { ok: true; minFee: string; maxFee: string }
  | { ok: false; message: string };

function parseFeeDraft(
  raw: string,
):
  | { state: "empty" }
  | { state: "invalid" }
  | { state: "valid"; value: number; canonical: string } {
  const trimmed = raw.trim();

  if (!trimmed) return { state: "empty" };
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return { state: "invalid" };

  const value = Number(trimmed);

  if (!Number.isFinite(value) || value < 0) return { state: "invalid" };

  return { state: "valid", value, canonical: String(value) };
}

/** Validates both fee drafts; empty inputs mean "no fee limit". */
function validateFeeDrafts(minRaw: string, maxRaw: string): FeeValidation {
  const min = parseFeeDraft(minRaw);
  const max = parseFeeDraft(maxRaw);

  if (min.state === "invalid") {
    return {
      ok: false,
      message: "Enter a valid minimum consultation fee (0 or more).",
    };
  }

  if (max.state === "invalid") {
    return {
      ok: false,
      message: "Enter a valid maximum consultation fee (0 or more).",
    };
  }

  if (min.state === "valid" && max.state === "valid" && min.value > max.value) {
    return {
      ok: false,
      message: "Minimum fee cannot be greater than maximum fee.",
    };
  }

  return {
    ok: true,
    minFee: min.state === "valid" ? min.canonical : "",
    maxFee: max.state === "valid" ? max.canonical : "",
  };
}

/** Canonical string for a (possibly empty) fee draft; empty when invalid. */
function feeDraftCanonical(raw: string) {
  const parsed = parseFeeDraft(raw);

  return parsed.state === "valid" ? parsed.canonical : "";
}

function parseFeeParam(value: string | null) {
  if (!value) return "";

  const parsed = parseFeeDraft(value);

  return parsed.state === "valid" ? parsed.canonical : "";
}

function parsePageParam(value: string | null) {
  const raw = value?.trim() ?? "";

  if (!/^\d+$/.test(raw)) return 1;

  const page = Number.parseInt(raw, 10);

  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

function buildListingUrl(params: Partial<AppliedFilters>) {
  const query = new URLSearchParams();

  if (params.department?.trim()) {
    query.set("department", params.department.trim());
  }

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.location?.trim()) {
    query.set("location", params.location.trim());
  }

  if (params.minFee) {
    query.set("minFee", params.minFee);
  }

  if (params.maxFee) {
    query.set("maxFee", params.maxFee);
  }

  if (params.sort === "rating") {
    query.set("sort", "rating");
  }

  if (params.page && params.page > 1) {
    query.set("page", String(params.page));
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
 * Reads the applied search and filter values from the URL. The view stays
 * mounted while the URL changes so typing/focus is never lost; only the
 * results list remounts (via `resultsKey`) to restart from a clean loading
 * state for each new filter combination.
 */
export function SpecialistDirectory() {
  const searchParams = useSearchParams();

  const applied = useMemo<AppliedFilters>(() => {
    const sortParam = searchParams.get("sort")?.trim().toLowerCase();

    return {
      department: searchParams.get("department")?.trim() ?? "",
      search: searchParams.get("search")?.trim() ?? "",
      location: (
        searchParams.get("location") ??
        searchParams.get("city") ??
        ""
      ).trim(),
      minFee: parseFeeParam(searchParams.get("minFee")),
      maxFee: parseFeeParam(searchParams.get("maxFee")),
      sort: sortParam === "rating" ? "rating" : "default",
      page: parsePageParam(searchParams.get("page")),
    };
  }, [searchParams]);

  return <SpecialistDirectoryView applied={applied} />;
}

function SpecialistDirectoryView({ applied }: { applied: AppliedFilters }) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(applied.search);
  const [departmentDraft, setDepartmentDraft] = useState(applied.department);
  const [locationDraft, setLocationDraft] = useState(applied.location);
  const [minFeeDraft, setMinFeeDraft] = useState(applied.minFee);
  const [maxFeeDraft, setMaxFeeDraft] = useState(applied.maxFee);
  const [sortDraft, setSortDraft] = useState<PublicDoctorSort>(applied.sort);

  // Fee errors are derived from the drafts, so the inline message updates as
  // the user types and disappears as soon as the values are valid again.
  const feeValidation = useMemo(
    () => validateFeeDrafts(minFeeDraft, maxFeeDraft),
    [minFeeDraft, maxFeeDraft],
  );
  const feeError = feeValidation.ok ? null : feeValidation.message;

  const loadDepartments = useCallback(
    () => departmentService.getDepartments(),
    [],
  );

  const {
    data: departmentsData,
    isLoading: departmentsLoading,
    error: departmentsError,
  } = useAsyncData(loadDepartments, "Unable to load departments right now.");

  const departments = useMemo(
    () => departmentsData?.data.departments ?? [],
    [departmentsData],
  );
  const cities = useMemo(
    () => departmentsData?.data.cities ?? [],
    [departmentsData],
  );

  const departmentOptions = useMemo(() => {
    const names = departments.map((item) => item.name);
    const current = applied.department;

    if (
      current &&
      !names.some((name) => name.toLowerCase() === current.toLowerCase())
    ) {
      names.push(current);
    }

    return names;
  }, [departments, applied.department]);

  // Keep the form drafts in sync when the URL changes externally (browser
  // back/forward, reset button, department card click). A draft is only
  // replaced when it still matches the previously applied value, so whatever
  // the user is currently typing is never overwritten by an in-flight update.
  const previousAppliedRef = useRef(applied);

  useEffect(() => {
    const previous = previousAppliedRef.current;
    previousAppliedRef.current = applied;

    if (previous.search !== applied.search) {
      setSearchInput((draft) =>
        draft.trim() === previous.search ? applied.search : draft,
      );
    }
    if (previous.department !== applied.department) {
      setDepartmentDraft((draft) =>
        draft.trim().toLowerCase() === previous.department.toLowerCase()
          ? applied.department
          : draft,
      );
    }
    if (previous.location !== applied.location) {
      setLocationDraft((draft) =>
        draft.trim() === previous.location ? applied.location : draft,
      );
    }
    if (previous.minFee !== applied.minFee) {
      setMinFeeDraft((draft) =>
        feeDraftCanonical(draft) === previous.minFee ? applied.minFee : draft,
      );
    }
    if (previous.maxFee !== applied.maxFee) {
      setMaxFeeDraft((draft) =>
        feeDraftCanonical(draft) === previous.maxFee ? applied.maxFee : draft,
      );
    }
    if (previous.sort !== applied.sort) {
      setSortDraft((draft) => (draft === previous.sort ? applied.sort : draft));
    }
  }, [applied]);

  // Live filtering: every edit to the bar is applied to the URL after a short
  // pause (one timer for all fields, so rapid edits never race each other).
  // Invalid fee values block updates and show an inline error instead.
  useEffect(() => {
    if (!feeValidation.ok) return;

    const nextUrl = buildListingUrl({
      department: departmentDraft,
      search: searchInput,
      location: locationDraft,
      minFee: feeValidation.minFee,
      maxFee: feeValidation.maxFee,
      sort: sortDraft,
      page: 1,
    });

    // Compare without the page so paging through results never resets to 1.
    if (nextUrl === buildListingUrl({ ...applied, page: 1 })) return;

    const timer = window.setTimeout(() => {
      router.replace(nextUrl, { scroll: false });
    }, FILTER_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [
    applied,
    departmentDraft,
    searchInput,
    locationDraft,
    sortDraft,
    feeValidation,
    router,
  ]);

  /** Returns the valid fee drafts; optionally surfaces the error as a toast. */
  const validateFees = (notify: boolean) => {
    if (!feeValidation.ok) {
      if (notify) toast.error(feeValidation.message);
      return null;
    }

    return { minFee: feeValidation.minFee, maxFee: feeValidation.maxFee };
  };

  const buildDraftFilters = (
    fees: { minFee: string; maxFee: string },
    nextDepartment: string = departmentDraft,
  ): AppliedFilters => ({
    department: nextDepartment.trim(),
    search: searchInput.trim(),
    location: locationDraft.trim(),
    minFee: fees.minFee,
    maxFee: fees.maxFee,
    sort: sortDraft,
    page: 1,
  });

  // Pressing Enter in any field applies the drafts immediately.
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const fees = validateFees(true);

    if (!fees) return;

    const nextUrl = buildListingUrl(buildDraftFilters(fees));

    if (nextUrl === buildListingUrl(applied)) return;

    router.replace(nextUrl, { scroll: false });
  };

  // When focus leaves the filter bar while the fees are invalid, also surface
  // the (already visible) inline error as a toast.
  const handleFormBlur = (event: ReactFocusEvent<HTMLFormElement>) => {
    if (!feeError) return;

    const nextFocus = event.relatedTarget as Node | null;

    if (nextFocus && event.currentTarget.contains(nextFocus)) return;

    toast.error(feeError);
  };

  const clearAll = () => {
    setSearchInput("");
    setDepartmentDraft("");
    setLocationDraft("");
    setMinFeeDraft("");
    setMaxFeeDraft("");
    setSortDraft("default");

    if (buildListingUrl(applied) === "/find-specialists") return;

    router.push("/find-specialists", { scroll: false });
  };

  const goToPage = (nextPage: number) => {
    const safePage = Math.max(1, Math.floor(nextPage));

    if (safePage === applied.page) return;

    router.push(buildListingUrl({ ...applied, page: safePage }));
  };

  // Hrefs for the department cards reflect the current drafts (so clicking a
  // card applies every draft filter together). Modified clicks (new tab) keep
  // normal link behaviour.
  const departmentFilterHref = (nextDepartment: string) => {
    const fees = validateFeeDrafts(minFeeDraft, maxFeeDraft);

    if (!fees.ok) {
      return buildListingUrl({
        ...applied,
        department: nextDepartment,
        page: 1,
      });
    }

    return buildListingUrl(buildDraftFilters(fees, nextDepartment));
  };

  const handleDepartmentCardClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    nextDepartment: string,
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    const fees = validateFees(true);

    if (!fees) return;

    setDepartmentDraft(nextDepartment.trim());

    const nextUrl = buildListingUrl(buildDraftFilters(fees, nextDepartment));

    if (nextUrl === buildListingUrl(applied)) return;

    router.push(nextUrl, { scroll: false });
  };

  const resultsKey = [
    applied.department,
    applied.search,
    applied.location,
    applied.minFee,
    applied.maxFee,
    applied.sort,
    applied.page,
  ].join("|");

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
              {applied.department
                ? `${applied.department} Specialists`
                : "Find the right specialist for your care"}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {applied.department
                ? `Explore verified doctors available in ${applied.department}.`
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

        {/* Search + filters */}
        <div className="mt-9 flex flex-col gap-4">
          {/* Unified search + filter bar: one card, fields inline on desktop
              (search first) and stacked/wrapped on smaller screens. Every
              edit applies itself after a short pause; the trailing icon
              button clears all filters. */}
          <form
            onSubmit={handleFormSubmit}
            onBlur={handleFormBlur}
            role="search"
            aria-label="Search and filter specialists"
            noValidate
            className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,0.62fr)_minmax(0,0.62fr)_minmax(0,1.05fr)] xl:items-end">
              <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                <label
                  htmlFor="specialist-search-input"
                  className={FILTER_LABEL_CLASS}
                >
                  Search Specialist / Clinic
                </label>
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="specialist-search-input"
                    type="text"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="Name, specialty, clinic..."
                    autoComplete="off"
                    className={cn(
                      FILTER_CONTROL_CLASS,
                      "pl-9",
                      searchInput && "pr-9",
                    )}
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput("")}
                      aria-label="Clear search"
                      title="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X aria-hidden="true" className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="specialist-department-filter"
                  className={FILTER_LABEL_CLASS}
                >
                  Department
                </label>
                <select
                  id="specialist-department-filter"
                  value={departmentDraft}
                  onChange={(event) => setDepartmentDraft(event.target.value)}
                  className={FILTER_CONTROL_CLASS}
                >
                  <option value="">All Departments</option>
                  {departmentOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="specialist-location-filter"
                  className={FILTER_LABEL_CLASS}
                >
                  Location / City
                </label>
                <input
                  id="specialist-location-filter"
                  list={CITY_LIST_ID}
                  value={locationDraft}
                  onChange={(event) => setLocationDraft(event.target.value)}
                  placeholder="e.g. Dhaka"
                  autoComplete="off"
                  className={FILTER_CONTROL_CLASS}
                />
                <datalist id={CITY_LIST_ID}>
                  {cities.map((city) => (
                    <option key={city} value={city} />
                  ))}
                </datalist>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="specialist-min-fee-filter"
                  className={FILTER_LABEL_CLASS}
                >
                  Min Fee
                </label>
                <input
                  id="specialist-min-fee-filter"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={minFeeDraft}
                  onChange={(event) => setMinFeeDraft(event.target.value)}
                  placeholder="500"
                  aria-invalid={feeError ? true : undefined}
                  aria-describedby={
                    feeError ? "specialist-fee-error" : undefined
                  }
                  className={FILTER_CONTROL_CLASS}
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="specialist-max-fee-filter"
                  className={FILTER_LABEL_CLASS}
                >
                  Max Fee
                </label>
                <input
                  id="specialist-max-fee-filter"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={maxFeeDraft}
                  onChange={(event) => setMaxFeeDraft(event.target.value)}
                  placeholder="2000"
                  aria-invalid={feeError ? true : undefined}
                  aria-describedby={
                    feeError ? "specialist-fee-error" : undefined
                  }
                  className={FILTER_CONTROL_CLASS}
                />
              </div>

              <div className="flex min-w-0 flex-col justify-end">
                <label htmlFor="specialist-sort-filter" className="sr-only">
                  Sort By
                </label>
                <div className="flex items-center gap-2">
                  <select
                    id="specialist-sort-filter"
                    value={sortDraft}
                    onChange={(event) =>
                      setSortDraft(
                        event.target.value === "rating" ? "rating" : "default",
                      )
                    }
                    className={FILTER_CONTROL_CLASS}
                  >
                    <option value="default">Default</option>
                    <option value="rating">Top Rated</option>
                  </select>
                  <button
                    type="button"
                    onClick={clearAll}
                    aria-label="Clear all filters"
                    title="Clear all filters"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            {feeError && (
              <p
                id="specialist-fee-error"
                role="alert"
                className="mt-3 flex items-center gap-1.5 text-xs font-medium text-destructive"
              >
                <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
                {feeError}
              </p>
            )}
          </form>

          {/* Department cards — kept below the search section. Clicking one
              selects it in the Department filter and updates the results;
              "All Departments" resets the department filter. */}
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
                  href={departmentFilterHref("")}
                  onClick={(event) => handleDepartmentCardClick(event, "")}
                  aria-current={!applied.department ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors",
                    !applied.department
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                  )}
                >
                  All Departments
                </Link>

                {departments.map((item) => {
                  const active =
                    applied.department.toLowerCase() === item.name.toLowerCase();

                  return (
                    <Link
                      key={item.slug || item.name}
                      href={departmentFilterHref(item.name)}
                      onClick={(event) =>
                        handleDepartmentCardClick(event, item.name)
                      }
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

        {/* Results: summary, loading/error/empty states, cards, pagination */}
        <DirectoryResults
          key={resultsKey}
          filters={applied}
          onPageChange={goToPage}
          onClearAll={clearAll}
        />
      </div>
    </section>
  );
}

/** Compacts a page list so long result sets stay readable on mobile. */
function getPageItems(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    total,
    current,
    current - 1,
    current + 1,
  ]);

  if (current <= 3) {
    [2, 3, 4].forEach((page) => pages.add(page));
  }

  if (current >= total - 2) {
    [total - 1, total - 2, total - 3].forEach((page) => pages.add(page));
  }

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items: Array<number | "ellipsis"> = [];
  let previous = 0;

  for (const page of sorted) {
    if (previous && page - previous > 1) items.push("ellipsis");
    items.push(page);
    previous = page;
  }

  return items;
}

/**
 * Fetches and renders one page of doctors for the applied filters. The
 * component is remounted (via `key`) whenever the applied filters or page
 * change, so each request starts from a clean loading state while the search
 * bar and filter controls above remain mounted and keep their focus.
 */
function DirectoryResults({
  filters,
  onPageChange,
  onClearAll,
}: {
  filters: AppliedFilters;
  onPageChange: (page: number) => void;
  onClearAll: () => void;
}) {
  const { department, search, location, minFee, maxFee, sort, page } = filters;

  const loadDoctors = useCallback(
    () =>
      doctorService.getPublicDoctors({
        department: department || undefined,
        search: search || undefined,
        location: location || undefined,
        minFee: minFee ? Number(minFee) : undefined,
        maxFee: maxFee ? Number(maxFee) : undefined,
        sort,
        page,
        limit: PAGE_SIZE,
        verifiedOnly: true,
      }),
    [department, search, location, minFee, maxFee, sort, page],
  );

  const {
    data: doctorsData,
    isLoading: doctorsLoading,
    error: doctorsError,
    reload: reloadDoctors,
  } = useAsyncData(loadDoctors, "Unable to load specialists right now.");

  // Surface fetch failures as a toast as well as the inline error state.
  useEffect(() => {
    if (doctorsError) toast.error(doctorsError);
  }, [doctorsError]);

  const doctors = doctorsData?.data.doctors ?? [];
  const pagination = doctorsData?.data.pagination ?? null;
  const total = pagination?.total ?? doctors.length;
  const pageLimit = pagination?.limit ?? PAGE_SIZE;
  const totalPages =
    pagination?.totalPages ?? (total > 0 ? Math.ceil(total / PAGE_SIZE) : 0);
  const currentPage = pagination?.page ?? page;
  const hasFilters = Boolean(
    department || search || location || minFee || maxFee || sort !== "default",
  );
  const outOfRange =
    !doctorsLoading &&
    !doctorsError &&
    doctors.length === 0 &&
    total > 0 &&
    totalPages > 0 &&
    currentPage > totalPages;
  const from =
    total === 0 || doctors.length === 0 ? 0 : (currentPage - 1) * pageLimit + 1;
  const to = from === 0 ? 0 : Math.min(total, from + doctors.length - 1);
  const onlyDepartmentFilter =
    Boolean(department) &&
    !search &&
    !location &&
    !minFee &&
    !maxFee &&
    sort === "default";

  const summary = doctorsLoading
    ? "Finding verified specialists..."
    : doctorsError
      ? "Specialists could not be loaded."
      : `${total} verified ${total === 1 ? "specialist" : "specialists"}${
          department ? ` in ${department}` : ""
        }${location ? ` in ${location}` : ""}${
          search ? ` matching “${search}”` : ""
        }${
          totalPages > 1 && doctors.length > 0
            ? ` · Showing ${from}–${to}`
            : ""
        }`;

  return (
    <>
      {/* Results summary */}
      <div className="mt-10 flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            {department ? `${department} Doctors` : "Available Specialists"}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground" aria-live="polite">
            {summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Clear filters
            </button>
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
            {outOfRange ? (
              <Search aria-hidden="true" className="size-6" />
            ) : (
              <Stethoscope aria-hidden="true" className="size-6" />
            )}
          </span>
          <h3 className="mt-4 text-base font-semibold text-foreground">
            {outOfRange
              ? "No specialists on this page"
              : hasFilters
                ? onlyDepartmentFilter
                  ? `No verified specialists in ${department} yet`
                  : "No verified specialists match your filters"
                : "No verified specialists available yet"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            {outOfRange
              ? `Page ${currentPage} is beyond the ${totalPages} ${
                  totalPages === 1 ? "page" : "pages"
                } of results for these filters.`
              : hasFilters
                ? onlyDepartmentFilter
                  ? "Verified doctors for this department will appear here once they are approved. Try another department or browse all specialists."
                  : "Try adjusting your search or filters, or clear them to see every verified specialist."
                : "Approved doctors will appear here as soon as they join CareSync."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {outOfRange ? (
              <button
                type="button"
                onClick={() => onPageChange(1)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Go to first page
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            ) : hasFilters ? (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                View all specialists
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            ) : null}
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

      {/* Pagination — preserves all active filters while changing pages */}
      {!doctorsLoading &&
        !doctorsError &&
        doctors.length > 0 &&
        totalPages > 1 && (
          <nav
            aria-label="Specialist pagination"
            className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row"
          >
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {from}–{to}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">{total}</span>{" "}
              specialists
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className={cn(
                  PAGINATION_BUTTON_CLASS,
                  "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                )}
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>

              {getPageItems(currentPage, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <span
                    key={`ellipsis-${index}`}
                    aria-hidden="true"
                    className="px-1 text-sm text-muted-foreground"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      if (item !== currentPage) onPageChange(item);
                    }}
                    aria-label={`Page ${item}`}
                    aria-current={item === currentPage ? "page" : undefined}
                    className={cn(
                      PAGINATION_BUTTON_CLASS,
                      item === currentPage
                        ? "border-primary bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                    )}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
                className={cn(
                  PAGINATION_BUTTON_CLASS,
                  "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                )}
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </nav>
        )}
    </>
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
        <Skeleton className="mt-9 h-96 w-full rounded-2xl sm:h-64 lg:h-44 xl:h-[6.6rem]" />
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
