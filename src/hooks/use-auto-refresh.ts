"use client";

import { useEffect, useRef } from "react";

interface UseAutoRefreshOptions {
  /** How often to resync while the tab is visible. Pass 0 to disable polling. */
  intervalMs?: number;
}

/**
 * Keeps a dashboard view in sync with server-side changes (for example a
 * Stripe webhook confirming a payment while the patient or doctor has the
 * page open):
 *
 *  - resyncs when the tab becomes visible again or regains focus,
 *  - resyncs when the page is restored from the back/forward cache,
 *  - polls on an interval while the tab is visible.
 *
 * `refresh` is read through a ref so passing an inline callback is safe and
 * never restarts the timers on every render.
 */
export function useAutoRefresh(
  refresh: () => void,
  { intervalMs = 15000 }: UseAutoRefreshOptions = {},
) {
  const refreshRef = useRef(refresh);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    const runIfVisible = () => {
      if (document.visibilityState === "visible") refreshRef.current();
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      // The initial load already fetches; only a bfcache restore needs this.
      if (event.persisted) refreshRef.current();
    };

    const timer =
      intervalMs > 0 ? window.setInterval(runIfVisible, intervalMs) : null;

    window.addEventListener("focus", runIfVisible);
    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", runIfVisible);

    return () => {
      if (timer !== null) window.clearInterval(timer);
      window.removeEventListener("focus", runIfVisible);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", runIfVisible);
    };
  }, [intervalMs]);
}
