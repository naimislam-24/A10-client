import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";

interface CareSyncLogoProps {
  className?: string;
  href?: string | null;
  compact?: boolean;
  /** Extra classes for the tagline, e.g. to control when it is shown. */
  taglineClassName?: string;
}

export function CareSyncLogo({
  className,
  href = "/",
  compact = false,
  taglineClassName,
}: CareSyncLogoProps) {
  const content = (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm ring-1 ring-primary/20">
        <HeartPulse className="size-5" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-lg font-bold tracking-tight text-foreground">
          Care<span className="text-primary">Sync</span>
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase",
              taglineClassName,
            )}
          >
            Telehealth &amp; Specialist Care
          </span>
        )}
      </span>
    </span>
  );

  if (!href) {
    return <span className={cn("inline-flex", className)}>{content}</span>;
  }

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      {content}
    </Link>
  );
}
