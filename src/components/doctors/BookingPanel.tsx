"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  AlertCircle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";

import { PayNowButton } from "@/components/payment/PayNowButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncData } from "@/hooks/use-async-data";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatTaka } from "@/lib/booking-format";
import { useSession } from "@/lib/auth-client";
import {
  formatAppointmentDate,
  formatAppointmentDateShort,
  formatTimeRange,
  getInitials,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { bookingService } from "@/services/booking.service";
import { doctorService } from "@/services/doctor.service";
import type { PublicDoctorDetail, PublicDoctorSlot } from "@/types/doctor";

interface BookingPanelProps {
  doctor: PublicDoctorDetail;
}

const bookingFormSchema = z.object({
  contactPhone: z
    .string()
    .trim()
    .min(1, "Contact phone is required")
    .max(25, "Contact phone must be 25 characters or fewer")
    .regex(/^\+?[0-9\s\-().]+$/, "Enter a valid phone number")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    }, "Enter a valid contact phone number"),
  primarySymptoms: z
    .string()
    .trim()
    .min(1, "Primary symptoms / reason for visit is required")
    .max(1000, "Primary symptoms must be 1,000 characters or fewer"),
  medicalHistory: z
    .string()
    .trim()
    .max(1000, "Medical history must be 1,000 characters or fewer"),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

const FIELD_CLASS =
  "mt-1.5 w-full rounded-xl border-[#E2E8F0] bg-[#F8FAFC] text-sm text-slate-900 shadow-none transition-colors placeholder:text-slate-400 focus-visible:border-[#0F766E] focus-visible:ring-3 focus-visible:ring-[#0F766E]/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-70 aria-invalid:border-rose-400 aria-invalid:ring-3 aria-invalid:ring-rose-500/15";

const EMPTY_SLOTS: PublicDoctorSlot[] = [];

function isSlotDisabled(slot: PublicDoctorSlot) {
  return !slot.isBookable || slot.isExpired || slot.status !== "Available";
}

function SlotStatusBadge({ slot }: { slot: PublicDoctorSlot }) {
  const label =
    slot.status === "Available"
      ? "Available"
      : slot.status === "Booked"
        ? "Booked"
        : slot.status === "Expired" || slot.isExpired
          ? "Expired"
          : "Unavailable";

  const styles =
    label === "Available"
      ? "border-[#14B8A6]/25 bg-[#F0FDFA] text-[#0F766E]"
      : label === "Booked"
        ? "border-rose-200 bg-rose-50 text-rose-600"
        : label === "Expired"
          ? "border-slate-200 bg-slate-100 text-slate-500"
          : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        styles,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full bg-current",
          label === "Expired" || label === "Unavailable"
            ? ""
            : label === "Booked"
              ? ""
              : "animate-pulse",
        )}
      />
      {label}
    </span>
  );
}

function SlotsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading consultation slots"
      className="grid gap-2.5 sm:grid-cols-2"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-[104px] rounded-xl" />
      ))}
    </div>
  );
}

export function BookingPanel({ doctor }: BookingPanelProps) {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();
  const user = session?.user;
  const role = user?.role;
  const isPatient = role === "patient";

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const payButtonRef = useRef<HTMLButtonElement>(null);

  // Signing in always lands on the homepage, so the Sign In link carries no
  // post-login destination into a protected workspace.
  const signInHref = "/sign-in";

  const loadSlots = useCallback(
    () => doctorService.getDoctorSlots(doctor.id).then((response) => response.data),
    [doctor.id],
  );

  const {
    data: slotsData,
    isLoading: slotsLoading,
    error: slotsError,
    reload: reloadSlots,
  } = useAsyncData(
    loadSlots,
    "We couldn't load this specialist's consultation slots.",
  );

  const slots = useMemo(() => {
    const source = slotsData?.slots ?? EMPTY_SLOTS;

    return [...source].sort((a, b) => {
      if (a.isExpired !== b.isExpired) return a.isExpired ? 1 : -1;

      return `${a.date}T${a.startTime}`.localeCompare(
        `${b.date}T${b.startTime}`,
      );
    });
  }, [slotsData]);

  // Only a slot that is still available counts as the selection. If a refresh
  // shows the selected slot was booked or expired meanwhile, it stops being
  // selected automatically and can never be submitted.
  const selectedSlot =
    slots.find(
      (slot) => slot.id === selectedSlotId && !isSlotDisabled(slot),
    ) ?? null;

  const {
    register,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    mode: "onTouched",
    defaultValues: {
      contactPhone: "",
      primarySymptoms: "",
      medicalHistory: "",
    },
  });

  const bookingLockedForRole = Boolean(user) && !isPatient;
  const isBusy = isSubmitting;
  const fieldsDisabled = isBusy || bookingLockedForRole;
  const displayFee = selectedSlot?.fee ?? doctor.consultationFee;

  /**
   * Runs inside PayNowButton on click: validate the form, create the pending
   * booking (which atomically reserves the slot in MongoDB), then hand the
   * slot id back so the checkout API can price and open Stripe Checkout.
   */
  const prepareCheckout = async (): Promise<{
    bookingId: string;
    slotId: string;
  } | null> => {
    if (!user) {
      toast.info("Sign in as a patient to book this consultation", {
        description:
          "You'll land on the homepage after signing in. Come back to this specialist to continue.",
      });
      router.push(signInHref);
      return null;
    }

    if (!isPatient) {
      toast.error("Only patient accounts can book consultations", {
        description: "Switch to a patient account to reserve a consultation slot.",
      });
      return null;
    }

    if (!selectedSlot || isSlotDisabled(selectedSlot)) {
      toast.error("Select an available slot", {
        description:
          "Choose an available date and time before continuing to payment.",
      });
      return null;
    }

    const valid = await trigger();

    if (!valid) {
      toast.error("Please check the form", {
        description:
          "Fix the highlighted fields before continuing to payment.",
      });
      return null;
    }

    try {
      const values = getValues();
      const response = await bookingService.createBooking(
        {
          doctorId: doctor.id,
          slotId: selectedSlot.id,
          contactPhone: values.contactPhone.trim(),
          primarySymptoms: values.primarySymptoms.trim(),
          medicalHistory: values.medicalHistory.trim() || undefined,
        },
        user.email,
      );

      return {
        bookingId: response.data.bookingId,
        slotId: selectedSlot.id,
      };
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;

      if (status === 401) {
        toast.error("Please sign in again", {
          description: getApiErrorMessage(
            error,
            "Your session has expired. Please sign in again.",
          ),
        });
        router.push(signInHref);
        return null;
      }

      if (status === 403 && bookingLockedForRole) {
        toast.error("Only patient accounts can book consultations", {
          description: getApiErrorMessage(
            error,
            "Sign in with a patient account to book this specialist.",
          ),
        });
        return null;
      }

      toast.error("Couldn't reserve this slot", {
        description: getApiErrorMessage(
          error,
          "Something went wrong while securing the slot. Please try again.",
        ),
      });

      if (status === 404 || status === 409) {
        setSelectedSlotId(null);
        reloadSlots();
      }

      return null;
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isBusy || isSessionPending || bookingLockedForRole) return;

    // Pressing Enter in a field uses the same guarded Pay Now handler.
    payButtonRef.current?.click();
  };

  return (
    <section
      aria-labelledby="book-slot-heading"
      className="min-w-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.35)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
            <CalendarClock aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <h2
              id="book-slot-heading"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              Book Consultation Slot
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              with {doctor.name}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Consultation Fee
          </p>
          <p className="mt-0.5 text-xl font-bold text-[#0F766E]">
            {formatTaka(displayFee, "Fee not listed")}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
          Select Available Date &amp; Time
        </h3>
        {slots.length > 0 && (
          <span className="shrink-0 text-[11px] font-medium text-slate-500">
            {slots.filter((slot) => !isSlotDisabled(slot)).length} available
          </span>
        )}
      </div>

      <div className="mt-3">
        {slotsLoading ? (
          <SlotsLoading />
        ) : slotsError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-700"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Couldn&apos;t load slots</p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-600">
                  {slotsError}
                </p>
                <button
                  type="button"
                  onClick={reloadSlots}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:ring-3 focus-visible:ring-rose-500/20 focus-visible:outline-none"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  Try again
                </button>
              </div>
            </div>
          </div>
        ) : slots.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-6 text-center">
            <CalendarClock
              aria-hidden="true"
              className="mx-auto size-7 text-slate-300"
            />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              No consultation slots published yet
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              This specialist has not added any upcoming availability. Please
              check back later.
            </p>
          </div>
        ) : (
          <div
            role="group"
            aria-label="Available consultation slots"
            className="grid max-h-[22rem] gap-2.5 overflow-y-auto p-0.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
          >
            {slots.map((slot) => {
              const disabled = isSlotDisabled(slot);
              const selected = slot.id === selectedSlot?.id;
              const isOnline = String(slot.mode).toLowerCase() === "online";
              const ModeIcon = isOnline ? Video : Building2;

              return (
                <button
                  key={slot.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${formatAppointmentDateShort(slot.date)}, ${formatTimeRange(slot.startTime, slot.endTime)}, ${slot.mode}, ${formatTaka(slot.fee)}, ${slot.status}`}
                  disabled={disabled}
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={cn(
                    "flex min-w-0 flex-col gap-1.5 rounded-xl border p-3 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-[#0F766E]/25",
                    selected
                      ? "border-[#0F766E] bg-[#F0FDFA] shadow-[0_0_0_1px_#0F766E]"
                      : disabled
                        ? "cursor-not-allowed border-[#E2E8F0] bg-slate-50/80 opacity-80"
                        : "cursor-pointer border-[#E2E8F0] bg-white hover:border-[#14B8A6]/60 hover:bg-[#F8FAFC]",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 text-xs font-bold break-words text-slate-900">
                      {formatAppointmentDateShort(slot.date)}
                    </span>
                    <SlotStatusBadge slot={slot} />
                  </div>

                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                    {selected && (
                      <CheckCircle2
                        aria-hidden="true"
                        className="size-4 shrink-0 text-[#0F766E]"
                      />
                    )}
                    <span className="min-w-0 break-words">
                      {formatTimeRange(slot.startTime, slot.endTime)}
                    </span>
                  </span>

                  <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
                        isOnline
                          ? "bg-[#0F766E]/10 text-[#0F766E]"
                          : "bg-slate-100 text-slate-600",
                      )}
                    >
                      <ModeIcon aria-hidden="true" className="size-3" />
                      {slot.mode}
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatTaka(slot.fee)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-[#E2E8F0] pt-5">
        {!isSessionPending && !user && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#14B8A6]/25 bg-[#F0FDFA] p-3 text-xs leading-relaxed text-[#0F766E]">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <p className="min-w-0">
              Have a CareSync patient account?{" "}
              <Link
                href={signInHref}
                className="font-bold underline decoration-[#0F766E]/40 underline-offset-2 hover:decoration-[#0F766E]"
              >
                Sign in to book
              </Link>{" "}
              — you&apos;ll come straight back to this specialist.
            </p>
          </div>
        )}

        {!isSessionPending && bookingLockedForRole && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="min-w-0">
              Only patient accounts can book consultations. You are signed in
              as a {String(role || "non-patient")} account, so booking is
              disabled here.
            </p>
          </div>
        )}

        {user && isPatient && (
          <p className="mb-4 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-xs leading-relaxed text-slate-600">
            Booking for{" "}
            <span className="font-semibold text-slate-800">
              {user.name || "Patient"}
            </span>{" "}
            <span className="break-all">({user.email})</span>
          </p>
        )}

        {selectedSlot && (
          <div
            aria-live="polite"
            className="mb-4 rounded-2xl border border-[#14B8A6]/25 bg-[#F0FDFA] p-3.5 text-left"
          >
            <p className="text-[11px] font-bold tracking-wider text-[#0F766E] uppercase">
              Payment Summary
            </p>

            <div className="mt-2.5 flex min-w-0 items-start gap-3">
              <Avatar className="size-11 shrink-0 ring-2 ring-[#0F766E]/10">
                {doctor.image ? (
                  <AvatarImage src={doctor.image} alt={doctor.name} />
                ) : null}
                <AvatarFallback className="bg-[#0F766E]/10 text-xs font-semibold text-[#0F766E]">
                  {getInitials(doctor.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Stethoscope
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#0F766E]"
                  />
                  <span className="break-words">{doctor.name}</span>
                </p>
                <p className="mt-0.5 text-xs break-words text-slate-600">
                  {[
                    ...new Set(
                      [
                        doctor.specialtyTitle || doctor.specialty,
                        doctor.department,
                      ].filter(Boolean),
                    ),
                  ].join(" · ") || "Specialist consultation"}
                </p>
              </div>
            </div>

            <dl className="mt-3 grid gap-2 border-t border-[#14B8A6]/20 pt-3 text-xs sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="font-medium text-slate-500">Selected date</dt>
                <dd className="mt-0.5 font-semibold break-words text-slate-800">
                  {formatAppointmentDate(selectedSlot.date)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-medium text-slate-500">Time</dt>
                <dd className="mt-0.5 font-semibold break-words text-slate-800">
                  {formatTimeRange(
                    selectedSlot.startTime,
                    selectedSlot.endTime,
                  )}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-medium text-slate-500">Mode</dt>
                <dd className="mt-0.5 font-semibold break-words text-slate-800">
                  {selectedSlot.mode}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-medium text-slate-500">
                  Consultation fee
                </dt>
                <dd className="mt-0.5 font-semibold break-words text-slate-800">
                  {formatTaka(displayFee, "Fee not listed")}{" "}
                  <span className="font-normal text-slate-500">BDT</span>
                </dd>
              </div>
            </dl>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#14B8A6]/20 pt-3">
              <span className="text-xs font-semibold text-slate-700">
                Total payable
              </span>
              <span className="text-base font-bold text-[#0F766E]">
                {formatTaka(displayFee, "Fee not listed")}{" "}
                <span className="text-[11px] font-semibold text-slate-500">
                  BDT
                </span>
              </span>
            </div>
          </div>
        )}

        <form
          noValidate
          onSubmit={handleFormSubmit}
          aria-busy={isBusy}
          className="space-y-4"
        >
          <div>
            <Label
              htmlFor="contactPhone"
              className="text-xs font-semibold text-slate-700"
            >
              Contact Phone
              <span aria-hidden="true" className="text-rose-500">
                *
              </span>
            </Label>
            <Input
              id="contactPhone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+880 17XX-XXXXXX"
              disabled={fieldsDisabled}
              aria-invalid={Boolean(errors.contactPhone)}
              aria-describedby={
                errors.contactPhone ? "contactPhone-error" : undefined
              }
              className={cn(FIELD_CLASS, "h-11 px-3.5")}
              {...register("contactPhone")}
            />
            {errors.contactPhone && (
              <p
                id="contactPhone-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.contactPhone.message}
              </p>
            )}
          </div>

          <div>
            <Label
              htmlFor="primarySymptoms"
              className="text-xs font-semibold text-slate-700"
            >
              Primary Symptoms / Reason for Visit
              <span aria-hidden="true" className="text-rose-500">
                *
              </span>
            </Label>
            <Textarea
              id="primarySymptoms"
              rows={3}
              placeholder="Briefly describe your main symptoms or the reason for this consultation"
              disabled={fieldsDisabled}
              aria-invalid={Boolean(errors.primarySymptoms)}
              aria-describedby={
                errors.primarySymptoms ? "primarySymptoms-error" : undefined
              }
              className={cn(FIELD_CLASS, "min-h-24 px-3.5 py-2.5")}
              {...register("primarySymptoms")}
            />
            {errors.primarySymptoms && (
              <p
                id="primarySymptoms-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.primarySymptoms.message}
              </p>
            )}
          </div>

          <div>
            <Label
              htmlFor="medicalHistory"
              className="text-xs font-semibold text-slate-700"
            >
              Relevant Medical History
              <span className="ml-1 text-[11px] font-normal text-slate-400">
                (optional)
              </span>
            </Label>
            <Textarea
              id="medicalHistory"
              rows={3}
              placeholder="Existing conditions, allergies, or current medications (optional)"
              disabled={fieldsDisabled}
              aria-invalid={Boolean(errors.medicalHistory)}
              aria-describedby={
                errors.medicalHistory ? "medicalHistory-error" : undefined
              }
              className={cn(FIELD_CLASS, "min-h-24 px-3.5 py-2.5")}
              {...register("medicalHistory")}
            />
            {errors.medicalHistory && (
              <p
                id="medicalHistory-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.medicalHistory.message}
              </p>
            )}
          </div>

          <PayNowButton
            ref={payButtonRef}
            className="mt-1"
            prepareCheckout={prepareCheckout}
            onBusyChange={setIsSubmitting}
            onCheckoutError={(booking) => {
              // The slot is already reserved by this pending booking, so send
              // the patient to its payment page to retry securely.
              router.push(
                `/dashboard/patient/payments/checkout/${booking.bookingId}`,
              );
            }}
            disabled={isSessionPending || bookingLockedForRole || isSubmitting}
          />

          <p className="flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-slate-500">
            <Lock
              aria-hidden="true"
              className="mt-0.5 size-3 shrink-0 text-[#0F766E]"
            />
            Your slot is reserved while you pay on Stripe&apos;s secure hosted
            checkout. No card details are collected or stored by CareSync.
          </p>
        </form>
      </div>
    </section>
  );
}
