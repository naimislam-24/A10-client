"use client";

import { useCallback } from "react";

import { useAsyncData } from "@/hooks/use-async-data";
import { departmentService } from "@/services/department.service";

/**
 * Shared loader for the public departments directory. Both the All
 * Departments page and the homepage section use this hook so the verified
 * doctor counts come from the same `GET /api/departments` response.
 */
export function useDepartments() {
  const loadDepartments = useCallback(
    () => departmentService.getDepartments(),
    [],
  );

  return useAsyncData(loadDepartments, "Unable to load departments right now.");
}
