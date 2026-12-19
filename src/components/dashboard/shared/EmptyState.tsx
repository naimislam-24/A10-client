import * as React from "react";
import type { LucideIcon } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Empty
      className={cn(
        "rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12",
        className
      )}
    >
      <EmptyHeader>
        {Icon && (
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-2xl bg-primary/10 text-primary"
          >
            <Icon className="size-5" />
          </EmptyMedia>
        )}
        <EmptyTitle className="text-base">{title}</EmptyTitle>
        {description && (
          <EmptyDescription className="max-w-md">{description}</EmptyDescription>
        )}
      </EmptyHeader>
      {action && <div className="mt-1 flex justify-center">{action}</div>}
    </Empty>
  );
}
