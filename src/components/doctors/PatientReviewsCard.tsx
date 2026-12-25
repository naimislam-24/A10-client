import { MessageSquareText, Star } from "lucide-react";

import { formatBookingTimestamp } from "@/lib/booking-format";
import { cn } from "@/lib/utils";
import type { PublicDoctorReview } from "@/types/doctor";

interface PatientReviewsCardProps {
  reviews: PublicDoctorReview[];
  rating: number | null;
}

function reviewerInitials(name: string) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  return (
    parts.map((part) => part[0]?.toUpperCase()).join("") || "P"
  );
}

export function PatientReviewsCard({
  reviews,
  rating,
}: PatientReviewsCardProps) {
  return (
    <section
      aria-labelledby="patient-reviews-heading"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.25)] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="patient-reviews-heading"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#14B8A6]/10 text-[#0F766E]">
            <MessageSquareText aria-hidden="true" className="size-4.5" />
          </span>
          Patient Reviews
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#F0FDFA] px-2 text-xs font-bold text-[#0F766E] ring-1 ring-[#0F766E]/10 ring-inset">
            {reviews.length}
          </span>
        </h2>

        {rating !== null && reviews.length > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-500/15 ring-inset">
            <Star
              aria-hidden="true"
              className="size-3.5 fill-amber-400 text-amber-400"
            />
            {rating.toFixed(1)} average rating
          </span>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-7 text-center text-sm text-slate-500">
          No written reviews yet for this specialist.
        </p>
      ) : (
        <div className="mt-5 space-y-5">
          {reviews.map((review, index) => {
            const reviewRating =
              typeof review.rating === "number" ? review.rating : null;

            return (
              <article
                key={review.id}
                className={cn(
                  "min-w-0",
                  index !== reviews.length - 1 &&
                    "border-b border-[#E2E8F0] pb-5",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0F766E]/10 text-xs font-bold text-[#0F766E]">
                      {reviewerInitials(review.reviewerName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {review.reviewerName}
                      </p>
                      <div
                        className="mt-0.5 flex items-center gap-0.5"
                        aria-label={
                          reviewRating !== null
                            ? `Rated ${reviewRating} out of 5`
                            : "No rating provided"
                        }
                      >
                        {reviewRating !== null ? (
                          Array.from({ length: 5 }).map((_, starIndex) => (
                            <Star
                              key={starIndex}
                              aria-hidden="true"
                              className={cn(
                                "size-3.5",
                                starIndex < Math.round(reviewRating)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-200",
                              )}
                            />
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Not rated
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {review.createdAt && (
                    <time
                      dateTime={review.createdAt}
                      className="shrink-0 text-[11px] text-slate-500"
                    >
                      {formatBookingTimestamp(review.createdAt)}
                    </time>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-line text-slate-600">
                  {review.comment}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
