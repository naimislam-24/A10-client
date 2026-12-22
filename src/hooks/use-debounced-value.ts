"use client";

import { useEffect, useState } from "react";

/**
 * Returns `value` after it stopped changing for `delay` ms. Used by the admin
 * search boxes so typing does not fire one API request per keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
