"use client";

import { useCallback } from "react";

import { useAsyncData } from "@/hooks/use-async-data";
import { doctorService } from "@/services/doctor.service";

/**
 * Loads the homepage "Featured Medical Specialists" list (top-rated approved
 * doctors with at least one patient rating) from `GET /api/featured-doctors`.
 */
export function useFeaturedDoctors() {
  const loadFeaturedDoctors = useCallback(
    () => doctorService.getFeaturedDoctors(),
    [],
  );

  return useAsyncData(
    loadFeaturedDoctors,
    "Unable to load featured specialists right now.",
  );
}
