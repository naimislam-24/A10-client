"use client";

import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Loader2, RotateCcw, Star } from "lucide-react";
import { toast } from "sonner";

import { usePatientSession } from "@/components/dashboard/patient/PatientDashboardProvider";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncData } from "@/hooks/use-async-data";
import { getApiErrorMessage } from "@/lib/api-error";
import { isAppointmentPaid } from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { reviewService } from "@/services/review.service";
import type { PatientAppointment } from "@/types/patient";
import type { ReviewEligibility } from "@/types/review";

const MIN_COMMENT_LENGTH = 10;
const MAX_COMMENT_LENGTH = 2000;

/** Shown for a paid visit whose consultation has not finished yet. */
export const REVIEW_PENDING_MESSAGE =
  "You can review this doctor after your consultation is completed.";

export interface ReviewableAppointment {
  id: string;
  status: PatientAppointment["status"] | string;
  paymentStatus: PatientAppointment["paymentStatus"];
}

interface AppointmentReviewProps {
  appointment: ReviewableAppointment;
  className?: string;
}

/**
 * "Rate your experience" block for a patient appointment card.
 *
 * - Unpaid visits render nothing (there is nothing to review yet).
 * - A paid visit that is not `Completed` shows REVIEW_PENDING_MESSAGE.
 * - A completed, paid visit asks the API whether the appointment is still
 *   reviewable, then shows either the submit form or the "Review Submitted"
 *   confirmation. Nothing about the doctor or patient id comes from the card:
 *   the backend resolves both from the appointment after verifying the JWT.
 */
export function AppointmentReview({
  appointment,
  className,
}: AppointmentReviewProps) {
  const patient = usePatientSession();

  if (!isAppointmentPaid(appointment.paymentStatus)) return null;

  if (appointment.status !== "completed") {
    return (
      <div
        role="status"
        className={cn(
          "rounded-xl border border-border/60 bg-muted/30 p-3",
          className,
        )}
      >
        <p className="text-xs leading-relaxed text-muted-foreground">
          {REVIEW_PENDING_MESSAGE}
        </p>
      </div>
    );
  }

  return (
    <CompletedAppointmentReview
      appointment={appointment}
      email={patient.email}
      className={className}
    />
  );
}

interface ReviewFormProps {
  appointment: ReviewableAppointment;
  email: string;
  className?: string;
}

function CompletedAppointmentReview({
  appointment,
  email,
  className,
}: ReviewFormProps) {
  const loadEligibility = useCallback(
    () =>
      reviewService
        .getEligibility(appointment.id, email)
        .then((response) => response.data),
    [appointment.id, email],
  );

  const { data, isLoading, error, reload, setData } =
    useAsyncData<ReviewEligibility>(
      loadEligibility,
      "We couldn't check whether this visit can be reviewed.",
    );

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    rating: number;
    comment: string;
  } | null>(null);

  // A review written earlier (or in this session) replaces the form with the
  // confirmation state, so the same appointment can never be reviewed twice.
  const existingReview = submitted ?? (data?.alreadyReviewed
    ? {
        rating: data.review?.rating ?? 0,
        comment: data.review?.comment ?? "",
      }
    : null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    const trimmed = comment.trim();

    if (rating < 1 || rating > 5) {
      setFieldError("Please choose a rating from 1 to 5 stars.");
      return;
    }

    if (trimmed.length < MIN_COMMENT_LENGTH) {
      setFieldError(`Please write at least ${MIN_COMMENT_LENGTH} characters.`);
      return;
    }

    if (trimmed.length > MAX_COMMENT_LENGTH) {
      setFieldError(
        `Your review cannot exceed ${MAX_COMMENT_LENGTH} characters.`,
      );
      return;
    }

    setFieldError(null);
    setSubmitting(true);

    try {
      const response = await reviewService.submit(
        { appointmentId: appointment.id, rating, comment: trimmed },
        email,
      );

      setSubmitted({ rating: response.data.rating, comment: response.data.comment });
      setData((current) =>
        current
          ? {
              ...current,
              eligible: false,
              alreadyReviewed: true,
              reason: null,
              review: {
                rating: response.data.rating,
                comment: response.data.comment,
                createdAt: response.data.createdAt,
              },
            }
          : current,
      );

      toast.success("Review submitted", {
        description: "Thanks for sharing your experience with this consultation.",
      });
    } catch (submitError) {
      const message = getApiErrorMessage(
        submitError,
        "We couldn't submit your review. Please try again.",
      );

      setFieldError(message);
      toast.error("Review not submitted", { description: message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-border/60 bg-muted/20 p-3.5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Rate Your Experience
        </p>
        {isLoading ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            Checking…
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 space-y-2"
          aria-label="Loading review status"
        >
          <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />
          <div className="h-14 w-full animate-pulse rounded-lg bg-muted" />
        </div>
      ) : error ? (
        <div className="mt-3 space-y-2">
          <p className="text-xs leading-relaxed text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={reload}
            className="h-8 px-3"
          >
            <RotateCcw className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : existingReview ? (
        <ReviewConfirmation rating={existingReview.rating} comment={existingReview.comment} />
      ) : data && !data.eligible ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {data.reason || REVIEW_PENDING_MESSAGE}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 space-y-3" noValidate>
          <p className="text-xs leading-relaxed text-muted-foreground">
            How was your consultation experience?
          </p>

          <div className="space-y-1.5">
            <Label htmlFor={`review-rating-${appointment.id}`} className="text-xs">
              Your rating
            </Label>
            <div
              id={`review-rating-${appointment.id}`}
              role="radiogroup"
              aria-label="Star rating"
              className="flex items-center gap-1"
              onMouseLeave={() => setHoveredRating(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const filled = value <= (hoveredRating || rating);

                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                    disabled={submitting}
                    onClick={() => {
                      setRating(value);
                      setFieldError(null);
                    }}
                    onMouseEnter={() => setHoveredRating(value)}
                    onFocus={() => setHoveredRating(value)}
                    onBlur={() => setHoveredRating(0)}
                    className="rounded-md p-0.5 transition-transform outline-none hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Star
                      aria-hidden="true"
                      className={cn(
                        "size-6 transition-colors",
                        filled
                          ? "fill-amber-400 text-amber-400"
                          : "text-border",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor={`review-comment-${appointment.id}`}
              className="text-xs"
            >
              Write Your Review
            </Label>
            <Textarea
              id={`review-comment-${appointment.id}`}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setFieldError(null);
              }}
              disabled={submitting}
              minLength={MIN_COMMENT_LENGTH}
              maxLength={MAX_COMMENT_LENGTH}
              rows={3}
              placeholder="Share your experience with this doctor..."
              aria-invalid={fieldError ? true : undefined}
              className="min-h-20 bg-background/60"
            />
            <p className="text-[11px] text-muted-foreground">
              {comment.trim().length}/{MAX_COMMENT_LENGTH} characters · minimum{" "}
              {MIN_COMMENT_LENGTH}
            </p>
          </div>

          {fieldError ? (
            <p role="alert" className="text-xs leading-relaxed text-destructive">
              {fieldError}
            </p>
          ) : null}

          <Button
            type="submit"
            size="sm"
            disabled={submitting}
            aria-busy={submitting}
            className="h-9 w-full px-4"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting…
              </>
            ) : (
              "Submit Review"
            )}
          </Button>
        </form>
      )}
    </div>
  );
}

/** Read-only state shown once a review exists for the appointment. */
function ReviewConfirmation({
  rating,
  comment,
}: {
  rating: number;
  comment: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-2 space-y-2 rounded-lg border border-success/30 bg-success/10 p-3"
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-success">
        <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
        Review Submitted
      </p>

      {rating > 0 ? (
        <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((value) => (
            <Star
              key={value}
              aria-hidden="true"
              className={cn(
                "size-4",
                value <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "text-border",
              )}
            />
          ))}
        </div>
      ) : null}

      {comment ? (
        <p className="text-xs leading-relaxed break-words text-foreground/80">
          {comment}
        </p>
      ) : null}
    </div>
  );
}

export default AppointmentReview;
