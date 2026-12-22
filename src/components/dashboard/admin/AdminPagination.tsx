"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AdminPagination as PaginationData } from "@/types/admin";

interface AdminPaginationProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  /** Noun shown in the summary line, e.g. "doctors". */
  itemLabel?: string;
  disabled?: boolean;
}

/**
 * Table footer pagination shared by the admin list pages: a result summary
 * plus previous/next controls backed by the API's pagination envelope.
 */
export function AdminPagination({
  pagination,
  onPageChange,
  itemLabel = "results",
  disabled = false,
}: AdminPaginationProps) {
  const { page, totalPages, total, limit } = pagination;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-border/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground tabular-nums">
        {total === 0
          ? `No ${itemLabel}`
          : `Showing ${from}–${to} of ${total} ${itemLabel}`}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-3.5" />
          Previous
        </Button>
        <span className="text-xs text-muted-foreground tabular-nums">
          Page {page} of {Math.max(1, totalPages)}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

export default AdminPagination;
