import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function PatientAppointmentCardSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-36 max-w-[50vw]" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-start gap-2.5 rounded-xl bg-muted/50 p-3"
            >
              <Skeleton className="size-4 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-2.5 w-16" />
                <Skeleton className="h-3.5 w-28" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

function RecentAppointmentRowSkeleton() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/70 p-3">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-32 max-w-[45%]" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-full max-w-xs" />
      </div>
    </div>
  );
}

export function PatientAppointmentListSkeleton({
  count = 4,
  compact = false,
  className,
}: {
  count?: number;
  compact?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <div className={cn("space-y-3", className)}>
        {Array.from({ length: count }).map((_, index) => (
          <RecentAppointmentRowSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4 lg:grid-cols-2", className)}>
      {Array.from({ length: count }).map((_, index) => (
        <PatientAppointmentCardSkeleton key={index} />
      ))}
    </div>
  );
}
