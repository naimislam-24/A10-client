import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const accentStyles = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground dark:text-warning",
  info: "bg-info/10 text-info",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  sky: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
} as const;

export type StatAccent = keyof typeof accentStyles;

export interface StatCardTrend {
  value: string;
  label?: string;
  direction?: "up" | "down";
  positive?: boolean;
}

export interface StatCardProps {
  title?: string;
  label?: string;
  value: string | number;
  change?: string;
  hint?: string;
  description?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | StatCardTrend;
  accent?: StatAccent;
  href?: string;
  className?: string;
}

export function StatCard({
  title,
  label,
  value,
  change,
  hint,
  description,
  icon: Icon,
  trend,
  accent = "primary",
  href,
  className,
}: StatCardProps) {
  const heading = title ?? label ?? "";
  const normalizedTrend: StatCardTrend | undefined =
    typeof trend === "object"
      ? trend
      : trend
        ? {
            value: change ?? "",
            direction: trend,
            label: hint,
          }
        : change
          ? { value: change, direction: "up", label: hint }
          : undefined;

  const direction = normalizedTrend?.direction ?? "up";
  const positive = normalizedTrend?.positive ?? direction === "up";
  const TrendIcon = direction === "up" ? ArrowUpRight : ArrowDownRight;
  const supportingText =
    normalizedTrend?.label ?? hint ?? description;
  const extraDescription =
    description && description !== supportingText ? description : undefined;

  const body = (
    <Card
      className={cn(
        "h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        className
      )}
    >
      <CardContent className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{heading}</p>
          <p className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {(normalizedTrend || supportingText) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              {normalizedTrend && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
                    positive
                      ? "bg-success/10 text-success"
                      : "bg-destructive/10 text-destructive"
                  )}
                >
                  <TrendIcon className="size-3" />
                  {normalizedTrend.value}
                </span>
              )}
              {supportingText && (
                <span className="text-muted-foreground">{supportingText}</span>
              )}
            </div>
          )}
          {extraDescription && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              {extraDescription}
            </p>
          )}
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            accentStyles[accent]
          )}
        >
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {body}
      </Link>
    );
  }

  return body;
}

export default StatCard;
