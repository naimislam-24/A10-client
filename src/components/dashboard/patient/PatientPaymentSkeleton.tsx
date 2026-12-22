import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function DesktopRowsSkeleton() {
  return (
    <div className="divide-y divide-border/70">
      {Array.from({ length: 5 }).map((_, row) => (
        <div key={row} className="flex items-center gap-4 px-4 py-4">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="ml-auto h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

function MobileCardsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, card) => (
        <Card key={card}>
          <CardContent className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-5 w-36" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-2 h-7 w-32" />
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-28" />
              </div>
              <div className="flex justify-between gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
            <Skeleton className="h-8 w-full rounded-lg" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function PatientPaymentsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading payment history"
    >
      <Card className="hidden overflow-hidden md:block">
        <CardContent className="px-0">
          <div className="flex items-center gap-4 border-b border-border/70 bg-muted/40 px-4 py-3">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="ml-auto h-3.5 w-16" />
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <DesktopRowsSkeleton />
        </CardContent>
      </Card>
      <div className="md:hidden">
        <MobileCardsSkeleton />
      </div>
    </div>
  );
}

export default PatientPaymentsSkeleton;
