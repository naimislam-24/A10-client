"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  RefreshCw,
  Search,
  Stethoscope,
  TriangleAlert,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api-error";
import { departmentHref } from "@/lib/departments";
import {
  isRecommendedDoctor,
  matchSymptomToSpecialization,
  sortRecommendedDoctors,
  TRIAGE_SYMPTOMS,
  type TriageSymptom,
} from "@/lib/triage";
import { cn } from "@/lib/utils";
import { doctorService } from "@/services/doctor.service";
import type { PublicDoctor } from "@/types/doctor";

type TriageStatus = "idle" | "loading" | "success" | "error" | "unmatched";

interface TriageResult {
  specialization: string;
  doctors: PublicDoctor[];
}

interface ResolvedTriage {
  specialization: string;
}

/**
 * Quick AI Triage panel rendered inside the homepage Banner's
 * "Quick AI Triage" tab.
 *
 * It fits inside the exact same outer slot as the Live Doctors panel: the
 * search row stays fixed while the quick symptoms, warnings and compact
 * recommendation scroll internally, so the Banner never grows or shrinks.
 *
 * A symptom (typed or picked from the quick options) is mapped through a
 * safe, predefined table to a CareSync specialization. Real approved and
 * verified doctors are then loaded from `GET /api/doctors/public` and the
 * View Doctors link opens `/find-specialists` pre-filtered to that
 * specialization. It only routes to a specialty; it never diagnoses.
 */
export default function QuickAiTriage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<TriageStatus>("idle");
  const [result, setResult] = useState<TriageResult | null>(null);
  const [resolved, setResolved] = useState<ResolvedTriage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const previewMatch = useMemo(
    () => matchSymptomToSpecialization(query),
    [query],
  );
  const selectedQuickId = previewMatch?.quickSymptomId ?? null;
  const emergencyWarning = previewMatch?.emergencyWarning ?? null;
  const isLoading = status === "loading";

  // Reveal the emergency warning or the latest status/result inside the
  // internal scroll area without scrolling the page or changing panel height.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    if (status === "idle") {
      if (emergencyWarning) {
        container.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const feedback = feedbackRef.current;
    if (!feedback) return;

    const containerRect = container.getBoundingClientRect();
    const feedbackRect = feedback.getBoundingClientRect();
    const top = feedbackRect.top - containerRect.top + container.scrollTop;

    container.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, [status, result, emergencyWarning]);

  const resetResults = () => {
    requestIdRef.current += 1;
    setStatus("idle");
    setResult(null);
    setResolved(null);
    setError(null);
    setValidationError(null);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    resetResults();
  };

  const handleSelectSymptom = (symptom: TriageSymptom) => {
    setQuery(symptom.label);
    resetResults();
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();

    const trimmed = query.trim();

    if (!trimmed) {
      setValidationError("Please enter or select a symptom before checking.");
      inputRef.current?.focus();
      return;
    }

    const match = matchSymptomToSpecialization(trimmed);
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setValidationError(null);
    setError(null);
    setResult(null);

    if (!match) {
      setResolved(null);
      setStatus("unmatched");
      return;
    }

    setResolved({ specialization: match.specialization });
    setStatus("loading");

    try {
      // Reuse the existing public doctors API: it only returns approved,
      // non-suspended doctors and filters on the real `department` field.
      const response = await doctorService.getPublicDoctors({
        department: match.specialization,
        verifiedOnly: true,
      });

      if (requestId !== requestIdRef.current) return;

      const doctors = sortRecommendedDoctors(
        response.data.doctors.filter((doctor) =>
          isRecommendedDoctor(doctor, match.specialization),
        ),
      );

      setResult({ specialization: match.specialization, doctors });
      setStatus("success");
    } catch (loadError: unknown) {
      if (requestId !== requestIdRef.current) return;

      setError(
        getApiErrorMessage(
          loadError,
          `Unable to load ${match.specialization} specialists right now.`,
        ),
      );
      setStatus("error");
    }
  };

  return (
    <div className="mt-1.5 flex min-h-0 min-w-0 flex-1 flex-col">
      {/* Search row: stays fixed at the top of the triage panel */}
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Symptom triage search"
        className="flex shrink-0 items-center gap-1.5"
      >
        <div className="relative min-w-0 flex-1">
          <Search
            size={14}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Type your symptom..."
            aria-label="Describe your symptom"
            aria-invalid={validationError ? true : undefined}
            aria-describedby={
              validationError ? "triage-validation-error" : undefined
            }
            autoComplete="off"
            enterKeyHint="search"
            className="h-8 w-full min-w-0 rounded-lg border border-border bg-card pr-2 pl-7 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-wait disabled:opacity-80"
        >
          {isLoading ? (
            <>
              <Loader2 size={13} aria-hidden="true" className="animate-spin" />
              Checking
            </>
          ) : (
            "Check"
          )}
        </button>
      </form>

      {validationError && (
        <p
          id="triage-validation-error"
          role="alert"
          className="mt-1 shrink-0 text-[11px] leading-4 font-medium text-destructive"
        >
          {validationError}
        </p>
      )}

      {/* Internally scrollable body — never expands the outer panel */}
      <div
        ref={scrollRef}
        className="mt-1.5 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto pr-0.5 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1"
      >
        {/* Emergency warning appears above the quick options so it is
            immediately visible when a chest-related symptom is entered. */}
        {emergencyWarning && (
          <div
            role="alert"
            className="mb-1.5 flex items-start gap-1.5 rounded-lg border border-destructive/30 bg-destructive/10 px-2 py-1 text-[10px] leading-3.5"
          >
            <TriangleAlert
              size={12}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-destructive"
            />
            <p className="min-w-0 text-foreground">
              <span className="font-bold text-destructive">
                Emergency warning:
              </span>{" "}
              {emergencyWarning}
            </p>
          </div>
        )}

        {/* Quick symptom options: clicking one fills the search box */}
        <div
          role="group"
          aria-label="Quick symptom options"
          className="grid grid-cols-2 gap-1.5"
        >
          {TRIAGE_SYMPTOMS.map((item) => {
            const selected = selectedQuickId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectSymptom(item)}
                className={cn(
                  "flex h-7 min-w-0 items-center justify-center gap-1 rounded-lg border px-1.5 text-[11px] leading-none font-semibold transition focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  selected
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent",
                )}
              >
                {selected && (
                  <Check size={11} aria-hidden="true" className="shrink-0" />
                )}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Status + compact recommendation */}
        {status !== "idle" && (
          <div ref={feedbackRef} className="mt-1.5 min-w-0">
            {/* Loading state */}
            {isLoading && resolved && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2 text-[11px] leading-4 text-muted-foreground"
              >
                <Loader2
                  size={13}
                  aria-hidden="true"
                  className="shrink-0 animate-spin text-primary"
                />
                <span className="min-w-0">
                  Finding approved and verified{" "}
                  <strong className="font-semibold text-foreground">
                    {resolved.specialization}
                  </strong>{" "}
                  specialists...
                </span>
              </div>
            )}

            {/* Compact recommendation */}
            {status === "success" && result && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-border bg-card px-2.5 py-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-6 min-w-0 items-center gap-1 rounded-full bg-accent px-2 text-[11px] leading-4 font-semibold text-primary">
                    <Stethoscope
                      size={12}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                    <span className="truncate">{result.specialization}</span>
                  </span>

                  <Link
                    href={departmentHref(result.specialization)}
                    className="inline-flex h-6 shrink-0 items-center justify-center gap-1 rounded-lg bg-primary px-2 text-[11px] font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    View Doctors
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </div>

                <p className="mt-1 text-[10px] leading-3.5 text-muted-foreground">
                  {result.doctors.length === 0
                    ? `No approved and verified ${result.specialization} specialists available yet.`
                    : `${result.doctors.length} approved and verified ${
                        result.doctors.length === 1
                          ? "specialist"
                          : "specialists"
                      } available.`}{" "}
                  Not a diagnosis.
                </p>
              </div>
            )}

            {/* Error state */}
            {status === "error" && error && resolved && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/25 bg-destructive/5 px-2.5 py-2"
              >
                <div className="flex items-start gap-1.5">
                  <AlertCircle
                    size={13}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-destructive"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] leading-4 font-semibold text-foreground">
                      Couldn&apos;t load {resolved.specialization} specialists
                    </p>
                    <p className="text-[11px] leading-4 text-muted-foreground">
                      {error}
                    </p>
                  </div>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleSubmit()}
                    className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[11px] font-semibold text-primary transition hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <RefreshCw size={11} aria-hidden="true" />
                    Try again
                  </button>

                  <Link
                    href={departmentHref(resolved.specialization)}
                    className="inline-flex h-7 items-center justify-center gap-1 rounded-lg bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    View Doctors
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}

            {/* Unmatched input */}
            {status === "unmatched" && (
              <p
                role="status"
                className="rounded-lg border border-dashed border-border bg-card px-2.5 py-2 text-[11px] leading-4 text-muted-foreground"
              >
                Couldn&apos;t reliably match “{query.trim()}” to a
                specialization. Try a specific symptom like Migraine, Skin
                Rash, Chest Tightness, Child Fever, or pick a quick option
                above.
              </p>
            )}
          </div>
        )}

        <p className="mt-1.5 text-[10px] leading-3.5 text-muted-foreground">
          This feature recommends a medical specialty and doctors based on your
          symptom; it does not diagnose any condition. In an emergency, seek
          immediate medical care.
        </p>
      </div>
    </div>
  );
}
