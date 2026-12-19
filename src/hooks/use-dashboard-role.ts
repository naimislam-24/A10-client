"use client";

import { usePathname } from "next/navigation";
import { getRoleFromPathname } from "@/lib/navigation";
import type { UserRole } from "@/types";

export function useDashboardRole(): UserRole | null {
  const pathname = usePathname();
  return getRoleFromPathname(pathname);
}
