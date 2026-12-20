import { isAxiosError } from "axios";

import type { ApiErrorEnvelope } from "@/types/api";

/**
 * Reads the message the API returned for a failed request so screens can show
 * a specific reason ("This time slot overlaps with an existing slot") instead
 * of a generic fallback. Network failures fall back to the supplied text.
 */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<ApiErrorEnvelope>(error)) {
    const message = error.response?.data?.message;

    if (message) return message;
  }

  if (error instanceof Error && error.message && !isAxiosError(error)) {
    return error.message;
  }

  return fallback;
}
