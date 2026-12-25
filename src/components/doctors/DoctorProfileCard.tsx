"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Languages,
  MapPin,
  ShieldCheck,
  Star,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/patient-format";
import type { PublicDoctorDetail } from "@/types/doctor";

interface DoctorProfileCardProps {
  doctor: PublicDoctorDetail;
}

const bookmarkListeners = new Set<() => void>();

/** Lets every mounted bookmark button refresh after a same-tab toggle. */
function notifyBookmarkListeners() {
  for (const listener of bookmarkListeners) listener();
}

function subscribeToBookmarks(onStoreChange: () => void) {
  bookmarkListeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);

  return () => {
    bookmarkListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl bg-[#F8FAFC] p-3.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#0F766E]/10 text-[#0F766E]">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-medium break-words text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

export function DoctorProfileCard({ doctor }: DoctorProfileCardProps) {
  const storageKey = `caresync:saved-doctor:${doctor.id}`;
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeToBookmarks(onStoreChange),
    [],
  );
  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(storageKey) === "1";
    } catch {
      // Private browsing / storage disabled: bookmark stays unsaved.
      return false;
    }
  }, [storageKey]);
  // Server renders unsaved; the client switches to the real stored value after
  // hydration without a mismatch.
  const saved = useSyncExternalStore(subscribe, getSnapshot, () => false);

  const toggleSaved = () => {
    try {
      if (saved) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage failures.
    }

    notifyBookmarkListeners();
  };

  const department = doctor.department || doctor.specialty || "Specialist";
  const city = (doctor.city || "").trim().toLowerCase();
  const titleParts = [doctor.specialtyTitle, doctor.department]
    .map((part) => String(part || "").trim())
    .filter(
      (part, index, all) =>
        Boolean(part) &&
        all.indexOf(part) === index &&
        part.toLowerCase() !== city,
    );
  const headline =
    titleParts.length > 0
      ? titleParts.join(" · ")
      : department || doctor.specialtyTitle || "Specialist";
  const location = doctor.city || doctor.clinic || "Not listed yet";
  const experience =
    doctor.experienceYears !== null && doctor.experienceYears !== undefined
      ? `${doctor.experienceYears} ${
          doctor.experienceYears === 1 ? "year" : "years"
        } of experience`
      : "Not listed yet";
  const reviewLabel = `${doctor.reviewCount} ${
    doctor.reviewCount === 1 ? "review" : "reviews"
  }`;

  return (
    <section
      aria-labelledby="doctor-profile-heading"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.25)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-[#0F766E]/15 bg-[#0F766E]/5 px-3 py-1 text-xs font-semibold text-[#0F766E]">
            {department}
          </span>

          {doctor.verified && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14B8A6]/25 bg-[#14B8A6]/10 px-3 py-1 text-xs font-semibold text-[#0F766E]">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Verified Specialist
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSaved}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${doctor.name} from saved specialists`
              : `Save ${doctor.name}`
          }
          className={cn(
            "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#14B8A6]/30",
            saved
              ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
              : "border-[#E2E8F0] bg-white text-slate-600 hover:border-[#0F766E]/40 hover:text-[#0F766E]",
          )}
        >
          {saved ? (
            <BookmarkCheck aria-hidden="true" className="size-4" />
          ) : (
            <Bookmark aria-hidden="true" className="size-4" />
          )}
          <span>{saved ? "Saved" : "Save"}</span>
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar className="size-24 shrink-0 rounded-2xl ring-2 ring-[#0F766E]/10 after:rounded-2xl sm:size-28">
          {doctor.image ? (
            <AvatarImage
              src={doctor.image}
              alt={doctor.name}
              className="rounded-2xl"
            />
          ) : null}
          <AvatarFallback className="rounded-2xl bg-[#0F766E]/10 text-2xl font-bold text-[#0F766E]">
            {getInitials(doctor.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <h1
            id="doctor-profile-heading"
            className="text-2xl font-bold tracking-tight break-words text-slate-900 sm:text-[28px]"
          >
            {doctor.name}
          </h1>
          <p className="mt-1 text-sm font-medium break-words text-slate-600 sm:text-base">
            {headline}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Star
                aria-hidden="true"
                className={cn(
                  "size-4",
                  doctor.rating !== null
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300",
                )}
              />
              {doctor.rating !== null ? (
                <>
                  <span className="font-bold text-slate-900">
                    {doctor.rating.toFixed(1)}
                  </span>
                  <span className="text-slate-500">/ 5</span>
                </>
              ) : (
                <span className="font-medium text-slate-500">No ratings yet</span>
              )}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              •
            </span>
            <span className="text-slate-600">{reviewLabel}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2">
        <InfoRow icon={Briefcase} label="Experience" value={experience} />
        <InfoRow
          icon={ShieldCheck}
          label="Medical registration no."
          value={doctor.registrationNumber || "Not listed yet"}
        />
        <InfoRow
          icon={Building2}
          label="Clinic / Hospital affiliation"
          value={doctor.hospitalAffiliation || doctor.clinic || "Not listed yet"}
        />
        <InfoRow icon={MapPin} label="Location" value={location} />
        <InfoRow
          icon={Languages}
          label="Spoken languages"
          value={
            doctor.languages.length > 0
              ? doctor.languages.join(", ")
              : "Not listed yet"
          }
        />
        <InfoRow
          icon={Stethoscope}
          label="Specialization"
          value={department}
        />
      </div>
    </section>
  );
}
