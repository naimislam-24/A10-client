"use client";

import * as React from "react";

/**
 * Copyright year for footers.
 *
 * `new Date()` must never run while prerendering (Next.js blocks unstable
 * `Date` reads in client components during static generation), and setting
 * state inside an effect is disallowed by the project's lint rules. The
 * year is therefore exposed as an external store: the server snapshot is
 * an empty string, and the client snapshot reads the date only in the
 * browser. React hydrates with the server snapshot first, so the server
 * and client markup stay identical.
 */

// The year only changes at midnight on New Year's, so no live subscription
// is needed; the stable identity keeps useSyncExternalStore from resubscribing.
const subscribe = () => () => {};

const getSnapshot = () => String(new Date().getFullYear());

const getServerSnapshot = () => "";

export function CurrentYear() {
  const year = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return <>{year}</>;
}
