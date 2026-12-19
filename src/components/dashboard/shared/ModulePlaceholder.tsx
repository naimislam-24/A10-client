import type { LucideIcon } from "lucide-react";
import { Breadcrumbs } from "@/components/dashboard/shared/Breadcrumbs";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";

interface ModulePlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
}

export function ModulePlaceholder({
  eyebrow,
  title,
  description,
  icon,
  emptyTitle,
  emptyDescription,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <Breadcrumbs />
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
      />
      <EmptyState
        icon={icon}
        title={emptyTitle}
        description={emptyDescription}
      />
    </div>
  );
}
