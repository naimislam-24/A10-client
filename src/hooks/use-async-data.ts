"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { getApiErrorMessage } from "@/lib/api-error";

export interface AsyncDataResult<T> {
  data: T | null;
  isLoading: boolean;
  /** True while a background `refresh()` is in flight (no loading skeleton). */
  isRefreshing: boolean;
  error: string | null;
  /** Refetch and show the loading state (e.g. Retry button). */
  reload: () => void;
  /**
   * Refetch quietly without replacing the current view with a skeleton. Used
   * for focus/visibility/interval sync. A failed refresh keeps the data that
   * is already on screen.
   */
  refresh: () => void;
  setData: Dispatch<SetStateAction<T | null>>;
}

interface LoadRequest {
  id: number;
  silent: boolean;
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
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [request, setRequest] = useState<LoadRequest>({ id: 0, silent: false });
  const requestIdRef = useRef(0);
  const dataRef = useRef<T | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    let active = true;
    const requestId = request.id;
    const silent = request.silent;
    const isCurrent = () => active && requestId === requestIdRef.current;

    loader()
      .then((result) => {
        if (!isCurrent()) return;
        setData(result);
        setError(null);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent()) return;

        // A background refresh never replaces a loaded view with an error
        // state because of a transient failure; the next sync can recover.
        if (silent && dataRef.current !== null) return;

        setError(getApiErrorMessage(loadError, fallbackError));
      })
      .finally(() => {
        if (!isCurrent()) return;
        setIsLoading(false);
        setIsRefreshing(false);
      });

    return () => {
      active = false;
    };
  }, [loader, request, fallbackError]);

  const reload = useCallback(() => {
    requestIdRef.current += 1;
    setIsLoading(true);
    setIsRefreshing(false);
    setError(null);
    setRequest({ id: requestIdRef.current, silent: false });
  }, []);

  const refresh = useCallback(() => {
    requestIdRef.current += 1;
    setIsRefreshing(true);
    setRequest({ id: requestIdRef.current, silent: true });
  }, []);

  return { data, isLoading, isRefreshing, error, reload, refresh, setData };
}
