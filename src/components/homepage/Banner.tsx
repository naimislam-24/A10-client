"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Users,
  Video,
  X,
} from "lucide-react";

import QuickAiTriage from "@/components/homepage/QuickAiTriage";
import { useAsyncData } from "@/hooks/use-async-data";
import { useAutoRefresh } from "@/hooks/use-auto-refresh";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatTaka } from "@/lib/booking-format";
import { cn } from "@/lib/utils";
import { departmentService } from "@/services/department.service";
import { doctorService } from "@/services/doctor.service";
import type { PublicDoctor } from "@/types/doctor";

const tabs = ["Live Doctors", "Quick AI Triage", "Trust Metrics"] as const;

type Tab = (typeof tabs)[number];

const SUGGESTION_LIMIT = 6;

function getInitials(name: string) {
  const parts = name
    .replace(/^dr\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  return (
    parts.map((part) => part[0]?.toUpperCase()).join("") ||
    name.slice(0, 2).toUpperCase() ||
    "DR"
  );
}

function doctorSubtitle(doctor: PublicDoctor) {
  return [doctor.department || doctor.specialty, doctor.city]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" • ");
}

function doctorFeeLabel(fee: string | null | undefined) {
  const formatted = formatTaka(fee, "");

  return formatted ? `${formatted} / visit` : "Fee not listed";
}

/** Real doctor photo with an initials fallback when the image is missing or fails. */
function DoctorAvatar({
  doctor,
  className,
}: {
  doctor: PublicDoctor;
  className: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = doctor.image?.trim() || "";
  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 font-bold text-primary",
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote upload hosts are not configured for next/image
        <img
          src={imageSrc}
          alt={`${doctor.name} profile photo`}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(imageSrc)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(doctor.name)}</span>
      )}
    </div>
  );
}

export default function Banner() {
  const [activeTab, setActiveTab] = useState<Tab>("Live Doctors");
  const [doctorIndex, setDoctorIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");

  // Reviewed doctors from the live Top Rated aggregation (only doctors with at
  // least one valid review, sorted by average rating then review count).
  const loadDoctors = useCallback(
    () => doctorService.getFeaturedDoctors(),
    [],
  );
  const {
    data: doctorsData,
    isLoading: doctorsLoading,
    error: doctorsError,
    reload: reloadDoctors,
  } = useAsyncData(
    loadDoctors,
    "Unable to load verified specialists right now.",
  );

  const loadDepartments = useCallback(
    () => departmentService.getDepartments(),
    [],
  );
  const { data: departmentsData } = useAsyncData(
    loadDepartments,
    "Unable to load departments right now.",
  );

  const loadStats = useCallback(() => doctorService.getPublicStats(), []);
  const {
    data: statsData,
    isLoading: statsLoading,
    isRefreshing: statsRefreshing,
    error: statsError,
    reload: reloadStats,
    refresh: refreshStats,
  } = useAsyncData(loadStats, "Unable to load platform metrics right now.");

  // Keep Trust Metrics in sync with MongoDB while that tab is open: resync on
  // tab activation, window focus/visibility, and a 15s poll. The other tabs
  // never trigger stats requests.
  const statsDataRef = useRef(statsData);
  const statsErrorRef = useRef(statsError);
  const trustTabActiveRef = useRef(false);

  useEffect(() => {
    statsDataRef.current = statsData;
    statsErrorRef.current = statsError;
    trustTabActiveRef.current = activeTab === "Trust Metrics";
  }, [statsData, statsError, activeTab]);

  const refreshStatsIfTrustTabActive = useCallback(() => {
    if (trustTabActiveRef.current) refreshStats();
  }, [refreshStats]);

  useAutoRefresh(refreshStatsIfTrustTabActive, { intervalMs: 15000 });

  useEffect(() => {
    if (activeTab !== "Trust Metrics") return;

    if (statsDataRef.current !== null) {
      // Quiet refresh keeps the current cards on screen while updating them.
      refreshStats();
    } else if (statsErrorRef.current) {
      // Recover from a failed first load with a visible loading state.
      reloadStats();
    }
  }, [activeTab, refreshStats, reloadStats]);

  // The API already returns only reviewed doctors in ranking order (unrounded
  // average rating desc, review count desc), so keep that exact order and only
  // keep doctors that actually have at least one valid (1-5) patient review.
  const liveDoctors = useMemo(
    () =>
      (doctorsData?.data.doctors ?? []).filter(
        (doctor) =>
          typeof doctor.rating === "number" &&
          Number.isFinite(doctor.rating) &&
          doctor.rating >= 1 &&
          doctor.rating <= 5 &&
          typeof doctor.reviewCount === "number" &&
          doctor.reviewCount >= 1,
      ),
    [doctorsData],
  );

  const doctorCount = liveDoctors.length;
  const currentDoctor =
    doctorCount > 0 ? liveDoctors[doctorIndex % doctorCount] : null;

  // Real departments that currently have at least one verified doctor.
  const popularSpecialties = useMemo(() => {
    const departments = departmentsData?.data.departments ?? [];

    return departments
      .filter((department) => department.verifiedDoctors > 0)
      .sort(
        (a, b) =>
          b.verifiedDoctors - a.verifiedDoctors || a.name.localeCompare(b.name),
      )
      .slice(0, 4);
  }, [departmentsData]);

  // Real cities taken from the verified doctors returned by the API.
  const popularCities = useMemo(() => {
    const cities = new Map<string, string>();

    for (const item of liveDoctors) {
      const value = item.city?.trim();

      if (!value) continue;

      const key = value.toLowerCase();

      if (!cities.has(key)) cities.set(key, value);
      if (cities.size >= 3) break;
    }

    return [...cities.values()];
  }, [liveDoctors]);

  const changeDoctor = (direction: number) => {
    if (doctorCount < 2) return;

    setDoctorIndex(
      (current) => (current + direction + doctorCount) % doctorCount,
    );
  };

  // ---------------------------------------------------------------------
  // Live search suggestions (debounced, real API)
  // ---------------------------------------------------------------------
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef(0);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsRetry, setSuggestionsRetry] = useState(0);
  const [suggestionsState, setSuggestionsState] = useState<{
    key: string;
    doctors: PublicDoctor[];
    error: string | null;
  }>({ key: "", doctors: [], error: null });

  const debouncedSearch = useDebouncedValue(search, 300);
  const debouncedCity = useDebouncedValue(city, 300);

  const trimmedSearch = search.trim();
  const trimmedCity = city.trim();
  const hasQuery = Boolean(trimmedSearch || trimmedCity);

  const debouncedKeywordSearch = debouncedSearch.trim();
  const debouncedKeywordCity = debouncedCity.trim();
  const requestKey = `${debouncedKeywordSearch}|${debouncedKeywordCity}`;
  const isDebouncing =
    trimmedSearch !== debouncedKeywordSearch ||
    trimmedCity !== debouncedKeywordCity;

  useEffect(() => {
    if (!debouncedKeywordSearch && !debouncedKeywordCity) return;

    let active = true;
    const key = `${debouncedKeywordSearch}|${debouncedKeywordCity}`;

    doctorService
      .getPublicDoctors({
        search: debouncedKeywordSearch || undefined,
        city: debouncedKeywordCity || undefined,
        verifiedOnly: true,
      })
      .then((response) => {
        if (!active) return;

        setSuggestionsState({
          key,
          doctors: response.data.doctors.slice(0, SUGGESTION_LIMIT),
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setSuggestionsState({
          key,
          doctors: [],
          error: getApiErrorMessage(
            error,
            "Unable to search specialists right now.",
          ),
        });
      });

    return () => {
      active = false;
    };
  }, [debouncedKeywordSearch, debouncedKeywordCity, suggestionsRetry]);

  const suggestionsSettled =
    Boolean(requestKey) && suggestionsState.key === requestKey;
  const suggestionsLoading = hasQuery && (isDebouncing || !suggestionsSettled);
  const suggestionDoctors = suggestionsSettled ? suggestionsState.doctors : [];
  const suggestionsError = suggestionsSettled ? suggestionsState.error : null;
  const showDropdown = showSuggestions && hasQuery;

  // Close the suggestions panel when clicking outside the search box.
  useEffect(() => {
    if (!showSuggestions) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!searchBoxRef.current?.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [showSuggestions]);

  const retrySuggestions = () => {
    setSuggestionsState({ key: "", doctors: [], error: null });
    setSuggestionsRetry((current) => current + 1);
  };

  // ---------------------------------------------------------------------
  // Executed search results (Enter / Find Specialist / popular chips)
  // ---------------------------------------------------------------------
  const [searchRequest, setSearchRequest] = useState<{
    search: string;
    city: string;
    id: number;
  } | null>(null);
  const [resultsState, setResultsState] = useState<{
    id: number;
    doctors: PublicDoctor[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!searchRequest) return;

    let active = true;
    const { id, search: keyword, city: location } = searchRequest;

    doctorService
      .getPublicDoctors({
        search: keyword || undefined,
        city: location || undefined,
        verifiedOnly: true,
      })
      .then((response) => {
        if (!active) return;

        setResultsState({ id, doctors: response.data.doctors, error: null });
      })
      .catch((error: unknown) => {
        if (!active) return;

        setResultsState({
          id,
          doctors: [],
          error: getApiErrorMessage(
            error,
            "Unable to search specialists right now.",
          ),
        });
      });

    return () => {
      active = false;
    };
  }, [searchRequest]);

  const searched = searchRequest !== null;
  const resultsSettled =
    searchRequest !== null && resultsState?.id === searchRequest.id;
  const resultsLoading = searched && !resultsSettled;
  const resultsError = resultsSettled ? resultsState.error : null;
  const results = resultsSettled ? resultsState.doctors : [];

  const startSearch = (nextSearch: string, nextCity: string) => {
    requestIdRef.current += 1;
    setShowSuggestions(false);
    setSearchRequest({
      search: nextSearch.trim(),
      city: nextCity.trim(),
      id: requestIdRef.current,
    });
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startSearch(search, city);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setShowSuggestions(true);
    // Editing the query hides the previous results until the next search runs.
    setSearchRequest(null);
  };

  const handleCityChange = (value: string) => {
    setCity(value);
    setShowSuggestions(true);
    setSearchRequest(null);
  };

  const clearSearch = () => {
    requestIdRef.current += 1;
    setSearch("");
    setCity("");
    setSearchRequest(null);
    setResultsState(null);
    setShowSuggestions(false);
  };

  const retryResults = () => {
    if (!searchRequest) return;

    requestIdRef.current += 1;
    setSearchRequest({
      ...searchRequest,
      id: requestIdRef.current,
    });
  };

  const selectSpecialty = (value: string) => {
    setSearch(value);
    startSearch(value, city);
  };

  const selectCity = (value: string) => {
    setCity(value);
    startSearch(search, value);
  };

  // ---------------------------------------------------------------------
  // Trust metrics derived from real database aggregates
  // ---------------------------------------------------------------------
  const stats = statsData?.data.stats ?? null;
  const statsUnavailable = !statsLoading && Boolean(statsError);
  const formatCount = (value: number) => value.toLocaleString("en-US");

  // The satisfaction hint line is always rendered (loading, empty reviews and
  // rated states), which keeps the two card rows the same height in every
  // state and on every breakpoint.
  const satisfactionHint = stats
    ? stats.satisfactionRate === null
      ? "No reviews yet"
      : `${formatCount(stats.reviewCount)} ${
          stats.reviewCount === 1 ? "review" : "reviews"
        }`
    : "\u00A0";

  // Ordered so Verified Doctors + Patient Satisfaction form the first row and
  // Completed Appointments + Registered Patients form the second row, matching
  // the existing 2x2 Trust Metrics card layout.
  const trustMetrics = [
    {
      key: "verified-doctors",
      value: stats ? formatCount(stats.verifiedDoctors) : "—",
      label: "Verified Doctors",
      hint: null as string | null,
      icon: ShieldCheck,
    },
    {
      key: "patient-satisfaction",
      value:
        stats && stats.satisfactionRate !== null
          ? `${stats.satisfactionRate}%`
          : "—",
      label: "Patient Satisfaction",
      hint: satisfactionHint,
      icon: Star,
    },
    {
      key: "completed-appointments",
      value: stats ? formatCount(stats.completedAppointments) : "—",
      label: "Completed Appointments",
      hint: null as string | null,
      icon: CalendarCheck,
    },
    {
      key: "registered-patients",
      value: stats ? formatCount(stats.registeredPatients) : "—",
      label: "Registered Patients",
      hint: null as string | null,
      icon: Users,
    },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Hero section */}
      <section className="relative overflow-hidden px-4 py-10 sm:px-8 lg:px-10 lg:py-12">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-secondary via-background to-accent" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:gap-12">
          {/* Left content */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1.5 text-xs font-semibold text-accent-foreground">
              <ShieldCheck size={15} />
              Verified Specialists • Real-Time Guaranteed Slots
            </div>

            <h1 className="text-[38px] font-extrabold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl xl:text-6xl">
              Intelligent Healthcare &amp;
              <span className="mt-1 block text-primary underline decoration-primary/40 decoration-[4px] underline-offset-8">
                Specialist Booking
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Explore verified medical specialists, inspect guaranteed In-Person
              or Online video slots, and get instant AI triage guidance with
              transparent clinical pricing.
            </p>

            {/* Search form */}
            <div ref={searchBoxRef} className="relative z-20 mt-7">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                aria-label="Search verified specialists"
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-[0_8px_24px_rgba(23,72,72,0.12)] sm:flex-row sm:items-center"
              >
                <label className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2">
                  <Search
                    size={19}
                    className="shrink-0 text-muted-foreground"
                  />
                  <input
                    value={search}
                    onChange={(event) => handleSearchChange(event.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setShowSuggestions(false);
                    }}
                    placeholder="Search specialty, condition, doctor, or city..."
                    aria-label="Search by doctor name, specialization, department, or location"
                    autoComplete="off"
                    className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                  {(search || city) && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Clear search"
                      title="Clear search"
                      className="shrink-0 rounded-full p-1 text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
                    >
                      <X size={16} />
                    </button>
                  )}
                </label>

                <div className="hidden h-8 w-px bg-border sm:block" />

                <label className="flex items-center gap-2 px-2 py-2 sm:w-[145px]">
                  <MapPin
                    size={18}
                    className="shrink-0 text-muted-foreground"
                  />
                  <input
                    value={city}
                    onChange={(event) => handleCityChange(event.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setShowSuggestions(false);
                    }}
                    placeholder="City (e.g. Dhaka)"
                    aria-label="City"
                    autoComplete="off"
                    className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                </label>

                <button
                  type="submit"
                  disabled={resultsLoading}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-80"
                >
                  {resultsLoading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      Find Specialist
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              {/* Live doctor suggestions */}
              {showDropdown && (
                <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-[0_18px_40px_rgba(23,72,72,0.18)]">
                  {suggestionsLoading ? (
                    <div
                      role="status"
                      className="flex items-center gap-2 px-4 py-4 text-sm text-muted-foreground"
                    >
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin text-primary"
                      />
                      Searching verified specialists...
                    </div>
                  ) : suggestionsError ? (
                    <div
                      role="alert"
                      className="flex flex-wrap items-start gap-2 px-4 py-3.5 text-sm"
                    >
                      <AlertCircle
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-destructive"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground">
                          Couldn&apos;t search specialists
                        </p>
                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                          {suggestionsError}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={retrySuggestions}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-accent"
                      >
                        <RefreshCw size={13} />
                        Retry
                      </button>
                    </div>
                  ) : suggestionDoctors.length === 0 ? (
                    <p
                      role="status"
                      className="px-4 py-4 text-sm leading-6 text-muted-foreground"
                    >
                      No doctors found
                      {trimmedSearch ? ` for “${trimmedSearch}”` : ""}
                      {trimmedCity ? ` in ${trimmedCity}` : ""}. Try another
                      doctor name, specialty, department, or city.
                    </p>
                  ) : (
                    <>
                      <ul
                        aria-label="Doctor suggestions"
                        className="max-h-[320px] overflow-y-auto py-1.5"
                      >
                        {suggestionDoctors.map((item) => (
                          <li key={item.id}>
                            <Link
                              href={`/doctors/${encodeURIComponent(item.id)}`}
                              onClick={() => setShowSuggestions(false)}
                              className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                            >
                              <DoctorAvatar
                                doctor={item}
                                className="h-10 w-10 text-xs"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold text-foreground">
                                  {item.name}
                                </span>
                                <span className="block truncate text-xs text-muted-foreground">
                                  {doctorSubtitle(item) ||
                                    "Verified specialist"}
                                </span>
                              </span>
                              <span className="shrink-0 text-right">
                                <span className="block text-xs font-semibold text-primary">
                                  {doctorFeeLabel(item.consultationFee)}
                                </span>
                                {typeof item.rating === "number" && (
                                  <span className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                    <Star
                                      size={11}
                                      fill="currentColor"
                                      aria-hidden="true"
                                    />
                                    {item.rating.toFixed(1)}
                                  </span>
                                )}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground">
                        <span>
                          Showing {suggestionDoctors.length} matching{" "}
                          {suggestionDoctors.length === 1
                            ? "specialist"
                            : "specialists"}
                        </span>
                        <button
                          type="button"
                          onClick={() => startSearch(search, city)}
                          className="font-semibold text-primary hover:underline"
                        >
                          View all results
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Popular searches — only real specialties/cities from the API */}
            {(popularSpecialties.length > 0 || popularCities.length > 0) && (
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-muted-foreground">
                  Popular:
                </span>

                {popularSpecialties.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => selectSpecialty(item.name)}
                    className="rounded-full bg-card/70 px-3 py-1.5 font-semibold text-secondary-foreground transition hover:bg-accent"
                  >
                    {item.name}
                  </button>
                ))}

                {popularCities.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectCity(item)}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-muted-foreground hover:bg-card"
                  >
                    <MapPin size={13} />
                    {item}
                  </button>
                ))}
              </div>
            )}

            {/* AI shortcut */}
            <button
              type="button"
              onClick={() => setActiveTab("Quick AI Triage")}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent-foreground hover:underline"
            >
              <Bot size={18} />
              Unsure which specialist? Try AI Health Assistant
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Right live ecosystem card */}
          <div className="rounded-[26px] border border-border bg-card p-5 shadow-[0_12px_35px_rgba(32,76,76,0.13)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2 text-[11px] font-bold tracking-wider text-primary">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  LIVE TELEHEALTH ECOSYSTEM
                </div>

                <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  Instant Care Coordination
                </h2>
              </div>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                <HeartPulse size={25} />
              </div>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Care coordination"
              className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
            >
              {tabs.map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-1 py-2.5 text-[11px] font-semibold transition sm:text-xs ${
                    activeTab === tab
                      ? "bg-card text-primary shadow-sm"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mt-4" role="tabpanel">
              {/* Live Doctors and Quick AI Triage share one identical grid slot.
                  The Live Doctors panel sets the slot dimensions; Triage
                  overlays it with internal scrolling, so switching between the
                  two tabs never changes the banner height or width. */}
              {(activeTab === "Live Doctors" ||
                activeTab === "Quick AI Triage") && (
                <div className="grid">
                  {/* Live doctors (kept mounted to define the exact slot size) */}
                  <div
                    aria-hidden={activeTab !== "Live Doctors"}
                    className={cn(
                      "col-start-1 row-start-1 min-w-0 rounded-2xl border border-border bg-muted/40 p-4",
                      activeTab !== "Live Doctors" &&
                        "pointer-events-none invisible select-none",
                    )}
                  >
                  {doctorsLoading ? (
                    <div
                      role="status"
                      aria-label="Loading verified doctors"
                      className="animate-pulse"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 rounded-full bg-primary/15" />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="h-4 w-2/3 rounded bg-primary/15" />
                          <div className="h-3 w-1/2 rounded bg-muted" />
                          <div className="h-3 w-1/3 rounded bg-muted" />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                        <div className="flex gap-2">
                          <div className="h-9 w-9 rounded-lg bg-muted" />
                          <div className="h-9 w-9 rounded-lg bg-muted" />
                        </div>
                        <div className="h-10 w-28 rounded-lg bg-primary/15" />
                      </div>

                      <span className="sr-only">
                        Loading verified doctors...
                      </span>
                    </div>
                  ) : doctorsError ? (
                    <div role="alert">
                      <div className="flex items-start gap-2">
                        <AlertCircle
                          size={18}
                          className="mt-0.5 shrink-0 text-destructive"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            Couldn&apos;t load verified doctors
                          </p>
                          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                            {doctorsError}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={reloadDoctors}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-primary transition hover:bg-accent"
                      >
                        <RefreshCw size={14} />
                        Try again
                      </button>
                    </div>
                  ) : !currentDoctor ? (
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                          <ShieldCheck size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-foreground">
                            No verified specialists yet
                          </h3>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            Approved doctors will appear here once they join
                            CareSync.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                        <span className="text-xs text-muted-foreground">
                          Check the specialist directory again soon.
                        </span>
                        <Link
                          href="/find-specialists"
                          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          Find Specialists
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <DoctorAvatar
                          doctor={currentDoctor}
                          className="h-14 w-14 text-lg"
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold break-words text-foreground">
                            {currentDoctor.name}
                          </h3>

                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {doctorSubtitle(currentDoctor) ||
                              "Verified specialist"}
                          </p>

                          <p className="mt-1 text-sm font-semibold text-primary">
                            {doctorFeeLabel(currentDoctor.consultationFee)}
                          </p>
                        </div>

                        {typeof currentDoctor.rating === "number" ? (
                          <div className="flex shrink-0 items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                            <Star size={15} fill="currentColor" />
                            {currentDoctor.rating.toFixed(1)}
                          </div>
                        ) : (
                          <span className="shrink-0 text-xs font-medium text-muted-foreground">
                            No ratings yet
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            aria-label="Previous doctor"
                            onClick={() => changeDoctor(-1)}
                            disabled={doctorCount < 2}
                            className="rounded-lg border border-border bg-card p-2 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card"
                          >
                            <ChevronLeft size={18} />
                          </button>

                          <button
                            type="button"
                            aria-label="Next doctor"
                            onClick={() => changeDoctor(1)}
                            disabled={doctorCount < 2}
                            className="rounded-lg border border-border bg-card p-2 hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>

                        {/* Keeps the same look; scrolls to the specialists
                            section instead of leaving the homepage. */}
                        <button
                          type="button"
                          onClick={() =>
                            document
                              .getElementById("featured-specialists")
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              })
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          Book Slot
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </>
                  )}
                  </div>

                  {/* Quick AI Triage overlays the exact Live Doctors slot.
                      Only mounted while its tab is active so it never covers
                      the Live Doctors panel and blocks its arrow buttons. */}
                  {activeTab === "Quick AI Triage" && (
                    <div className="relative col-start-1 row-start-1 min-w-0">
                      <div className="absolute inset-0 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-muted/40 p-4">
                        <div className="flex shrink-0 items-center gap-2 text-primary">
                          <Bot size={20} className="shrink-0" />
                          <div className="min-w-0">
                            <h3 className="text-sm leading-tight font-bold">
                              AI Health Assistant
                            </h3>
                            <p className="text-[11px] leading-4 text-muted-foreground">
                              Find the right specialist for your healthcare
                              needs.
                            </p>
                          </div>
                        </div>

                        <QuickAiTriage />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Trust metrics */}
              {activeTab === "Trust Metrics" && (
                <div
                  role="group"
                  aria-label="Live platform trust metrics"
                  aria-busy={statsLoading || statsRefreshing}
                  className="grid"
                >
                  {/* Success layer. It stays mounted (visually hidden) while
                      loading or errored so the card grid always defines the
                      exact Trust Metrics panel size in every state. */}
                  <div
                    aria-hidden={
                      statsLoading || statsUnavailable ? true : undefined
                    }
                    className={cn(
                      "col-start-1 row-start-1 grid grid-cols-2 gap-3",
                      (statsLoading || statsUnavailable) &&
                        "pointer-events-none invisible select-none",
                    )}
                  >
                    {trustMetrics.map((metric) => (
                      <div
                        key={metric.key}
                        className="rounded-xl border border-border bg-muted/40 p-3"
                      >
                        <metric.icon
                          size={18}
                          aria-hidden="true"
                          className="mb-1 text-primary"
                        />

                        <p className="text-xl font-bold text-primary">
                          {metric.value}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {metric.label}
                        </p>

                        {metric.hint !== null && (
                          <p className="mt-0.5 text-[10px] leading-[15px] text-muted-foreground">
                            {metric.hint || "\u00A0"}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Loading state */}
                  {statsLoading && (
                    <div
                      role="status"
                      aria-live="polite"
                      aria-label="Loading live platform metrics"
                      className="col-start-1 row-start-1 grid grid-cols-2 gap-3"
                    >
                      {trustMetrics.map((metric) => (
                        <div
                          key={metric.key}
                          className="h-full animate-pulse rounded-xl border border-border bg-muted/40 p-3"
                        >
                          <div className="mb-1 h-[18px] w-[18px] rounded bg-primary/15" />
                          <div className="flex h-7 items-center">
                            <div className="h-5 w-12 rounded bg-primary/15" />
                          </div>
                          <div className="mt-1 h-4 w-4/5 rounded bg-muted" />
                          {metric.hint !== null && (
                            <div className="mt-0.5 flex h-[15px] items-center">
                              <div className="h-2 w-14 rounded bg-muted" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Error state */}
                  {statsUnavailable && (
                    <div
                      role="alert"
                      className="col-start-1 row-start-1 flex min-h-0 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2 text-center"
                    >
                      <div className="flex items-center gap-1.5">
                        <AlertCircle
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-destructive"
                        />
                        <p className="text-xs font-semibold text-foreground">
                          Couldn&apos;t load live metrics
                        </p>
                      </div>

                      <p className="line-clamp-2 text-[11px] leading-4 text-muted-foreground">
                        {statsError}
                      </p>

                      <button
                        type="button"
                        onClick={reloadStats}
                        className="inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[11px] font-semibold text-primary transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        <RefreshCw size={12} aria-hidden="true" />
                        Try again
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Specialist registration */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-secondary p-4">
              <div>
                <h3 className="text-sm font-bold">
                  Are you a licensed specialist?
                </h3>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Manage daily slots, patient queues &amp; digital
                  prescriptions.
                </p>
              </div>

              <a
                href="/sign-up"
                className="shrink-0 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Join Now
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Search results */}
      {searched && (
        <section
          aria-labelledby="banner-search-results-heading"
          className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-10"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="banner-search-results-heading"
                className="text-2xl font-bold"
              >
                Available Specialists
              </h2>

              {!resultsLoading && !resultsError && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {results.length} verified{" "}
                  {results.length === 1 ? "specialist" : "specialists"} found
                  {searchRequest?.search
                    ? ` for “${searchRequest.search}”`
                    : ""}
                  {searchRequest?.city ? ` in ${searchRequest.city}` : ""}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={clearSearch}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Clear search
            </button>
          </div>

          {resultsLoading && (
            <div
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label="Searching verified specialists"
            >
              {["a", "b", "c"].map((key) => (
                <div
                  key={key}
                  className="animate-pulse rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="mb-3 h-12 w-12 rounded-full bg-primary/15" />
                  <div className="h-5 w-2/3 rounded bg-primary/15" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-muted" />
                  <div className="mt-3 h-4 w-1/3 rounded bg-muted" />
                </div>
              ))}
              <span className="sr-only">Searching verified specialists...</span>
            </div>
          )}

          {!resultsLoading && resultsError && (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-xl bg-card p-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-destructive"
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Couldn&apos;t complete the search
                  </p>
                  <p className="mt-0.5 text-sm">{resultsError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={retryResults}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          )}

          {!resultsLoading && !resultsError && results.length === 0 && (
            <p className="rounded-xl bg-card p-5 text-muted-foreground">
              No specialists found
              {searchRequest?.search ? ` for “${searchRequest.search}”` : ""}
              {searchRequest?.city ? ` in ${searchRequest.city}` : ""}. Try
              another doctor name, specialty, department, or city.
            </p>
          )}

          {!resultsLoading && !resultsError && results.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => (
                <Link
                  key={item.id}
                  href={`/doctors/${encodeURIComponent(item.id)}`}
                  className="group block rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <DoctorAvatar doctor={item} className="h-12 w-12 text-sm" />
                    {typeof item.rating === "number" && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                        <Star
                          size={14}
                          fill="currentColor"
                          aria-hidden="true"
                        />
                        {item.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  <h3 className="break-words text-lg font-bold text-foreground">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {doctorSubtitle(item) || "Verified specialist"}
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="font-semibold text-primary">
                      {doctorFeeLabel(item.consultationFee)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      View details
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Feature highlights */}
      <section className="mx-auto grid max-w-[1440px] gap-4 px-4 py-8 sm:grid-cols-3 sm:px-8 lg:px-10">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Specialists",
            description: "Explore specialist profiles and expertise.",
          },
          {
            icon: CalendarCheck,
            title: "Easy Slot Booking",
            description: "Find convenient consultation times.",
          },
          {
            icon: Video,
            title: "Online Consultation",
            description: "Connect with doctors from anywhere.",
          },
        ].map((feature) => (
          <div
            key={feature.title}
            className="flex items-start gap-3 rounded-2xl border border-border bg-card/70 p-5"
          >
            <div className="rounded-xl bg-primary/15 p-3 text-primary">
              <feature.icon size={22} />
            </div>

            <div>
              <h3 className="font-bold">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
