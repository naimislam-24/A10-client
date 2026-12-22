"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { getApiErrorMessage } from "@/lib/api-error";

export interface AsyncDataResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
  setData: Dispatch<SetStateAction<T | null>>;
}

/**
 * Loads an async resource for client dashboard pages and exposes loading,
 * error, retry and optimistic local updates.
 *
 * `loader` is a dependency of the request, so callers should wrap it in
 * `useCallback` with the values the request depends on (e.g. the signed-in
 * patient id and email). `reload()` refetches the resource and puts the view
 * back into its loading state.
 */
export function useAsyncData<T>(
  loader: () => Promise<T>,
  fallbackError = "Failed to load data",
): AsyncDataResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    let active = true;

    const isCurrent = () => active && requestId === requestIdRef.current;

    loader()
      .then((result) => {
        if (!isCurrent()) return;
        setData(result);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent()) return;
        setError(getApiErrorMessage(loadError, fallbackError));
      })
      .finally(() => {
        if (!isCurrent()) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loader, reloadToken, fallbackError]);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((token) => token + 1);
  }, []);

  return { data, isLoading, error, reload, setData };
}
