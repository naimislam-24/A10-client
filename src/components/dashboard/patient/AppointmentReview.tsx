"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import { useSession } from "@/lib/auth-client";
import { getInitials } from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { reviewService } from "@/services/review.service";
import type { PatientAppointment } from "@/types/patient";
import type { ReviewEligibility } from "@/types/review";

const MIN_COMMENT_LENGTH = 10;
const MAX_COMMENT_LENGTH = 2000;

export interface ReviewableAppointment {
  id: string;
  status: PatientAppointment["status"] | string;
  paymentStatus: PatientAppointment["paymentStatus"];
  /** Server-provided flag from the `reviews` collection. */
  hasReviewed?: boolean;
  /** Display-only doctor details read from the appointment record. */
  doctorName?: string;
  doctorImage?: string | null;
}

interface AppointmentReviewProps {
  appointment: ReviewableAppointment;
  className?: string;
  /** Disables the button while another action on the card is in progress. */
  disabled?: boolean;
  /** Refetches appointments so `hasReviewed` comes from MongoDB again. */
  onReviewSubmitted?: () => void;
}

/**
 * Review action for a patient appointment card.
 *
 * Only a `Completed` appointment offers a "Write Review" button — pending,
 * confirmed and cancelled appointments render nothing, leaving the card design
 * unchanged. Clicking it opens a modal with a 1–5 star rating and a comment;
 * the request sends only `{ appointmentId, rating, comment }` and the backend
 * re-derives patient/doctor identity, payment and completion status from the
 * verified JWT and MongoDB records. The button's final "Review Submitted"
 * state is driven solely by the server-provided `hasReviewed` flag; submitting
 * or rejecting a duplicate refetches appointments from MongoDB.
 */
export function AppointmentReview({
  appointment,
  className,
  disabled = false,
  onReviewSubmitted,
}: AppointmentReviewProps) {
  if (appointment.status !== "completed") {
    return null;
  }

  return (
    <CompletedAppointmentReview
      appointment={appointment}
      className={className}
      disabled={disabled}
      onReviewSubmitted={onReviewSubmitted}
    />
  );
}

function CompletedAppointmentReview({
  appointment,
  className,
  disabled = false,
  onReviewSubmitted,
}: AppointmentReviewProps) {
  const { data: session } = useSession();
  const email = session?.user?.email ?? "";

  const [open, setOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Only the backend's `hasReviewed` (computed from the reviews collection)
  // decides whether the Write Review button is replaced.
  const alreadyReviewed = appointment.hasReviewed === true;

  const checkEligibility = async () => {
    setChecking(true);
    setCheckError(null);
    setEligibility(null);

    try {
      const response = await reviewService.getEligibility(appointment.id, email);
      setEligibility(response.data);
    } catch (checkFailure) {
      setCheckError(
        getApiErrorMessage(
          checkFailure,
          "We couldn't check whether this visit can be reviewed.",
        ),
      );
    } finally {
      setChecking(false);
    }
  };

  const handleOpen = async () => {
    if (alreadyReviewed || disabled) return;

    setRating(0);
    setHoveredRating(0);
    setComment("");
    setFieldError(null);
    setOpen(true);

    await checkEligibility();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting || alreadyReviewed || checking || !eligibility?.eligible) {
      return;
    }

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
      await reviewService.submit(
        { appointmentId: appointment.id, rating, comment: trimmed },
        email,
      );

      setOpen(false);
      onReviewSubmitted?.();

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

      // A duplicate (409) means a review already exists in MongoDB: keep the
      // error toast visible and resync the appointment list's `hasReviewed`.
      if (submitError && typeof submitError === "object" && "response" in submitError) {
        const status = (
          submitError as { response?: { status?: number } }
        ).response?.status;

        if (status === 409) {
          onReviewSubmitted?.();
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={cn("flex items-center justify-end", className)}>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!submitting) setOpen(nextOpen);
        }}
      >
        <Button
          type="button"
          size="sm"
          variant={alreadyReviewed ? "secondary" : "default"}
          disabled={alreadyReviewed || disabled}
          aria-busy={checking}
          onClick={() => void handleOpen()}
          aria-label={
            alreadyReviewed
              ? `Review submitted for appointment with ${appointment.doctorName || "doctor"}`
              : `Write a review for appointment with ${appointment.doctorName || "doctor"}`
          }
          className="h-8 px-3"
        >
          {alreadyReviewed ? (
            <CheckCircle2 aria-hidden="true" className="size-3.5" />
          ) : (
            <Star aria-hidden="true" className="size-3.5" />
          )}
          {alreadyReviewed ? "Review Submitted" : "Write Review"}
        </Button>

        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Rate your consultation and share your experience.
            </DialogDescription>
          </DialogHeader>

          {appointment.doctorName ? (
            <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
              <Avatar className="size-10 shrink-0">
                {appointment.doctorImage ? (
                  <AvatarImage
                    src={appointment.doctorImage}
                    alt={appointment.doctorName}
                  />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {getInitials(appointment.doctorName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {appointment.doctorName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Your doctor for this consultation
                </p>
              </div>
            </div>
          ) : null}

          {checking ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 py-6 text-sm text-muted-foreground"
            >
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Checking review eligibility…
            </div>
          ) : checkError ? (
            <div className="space-y-3 py-2">
              <p role="alert" className="text-sm text-destructive">
                {checkError}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void checkEligibility()}
              >
                Try again
              </Button>
            </div>
          ) : eligibility && !eligibility.eligible ? (
            <p
              role="status"
              className="rounded-xl bg-muted/40 p-3 text-sm leading-relaxed text-muted-foreground"
            >
              {eligibility.reason ||
                "You can review this doctor after your consultation is completed."}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="review-rating" className="text-xs">
                  Your rating
                </Label>
                <div
                  id="review-rating"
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
                            "size-7 transition-colors",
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
                <Label htmlFor="review-comment" className="text-xs">
                  Write Your Review
                </Label>
                <Textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => {
                    setComment(event.target.value);
                    setFieldError(null);
                  }}
                  disabled={submitting}
                  minLength={MIN_COMMENT_LENGTH}
                  maxLength={MAX_COMMENT_LENGTH}
                  rows={4}
                  placeholder="Share your experience with this doctor..."
                  aria-invalid={fieldError ? true : undefined}
                />
                <p className="text-[11px] text-muted-foreground">
                  {comment.trim().length}/{MAX_COMMENT_LENGTH} characters ·
                  minimum {MIN_COMMENT_LENGTH}
                </p>
              </div>

              {fieldError ? (
                <p role="alert" className="text-xs leading-relaxed text-destructive">
                  {fieldError}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={submitting || !eligibility?.eligible}
                aria-busy={submitting}
                className="h-9 w-full"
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
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AppointmentReview;
