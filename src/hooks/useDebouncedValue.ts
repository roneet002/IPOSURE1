"use client";

import { useEffect, useState } from "react";

/**
 * Debounce a fast-changing value (search boxes): the returned value only
 * updates after `delay` ms of silence, so expensive filtering/rendering
 * does not run on every keystroke.
 */
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
