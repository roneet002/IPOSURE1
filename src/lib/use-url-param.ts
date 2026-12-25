"use client";

import { useSyncExternalStore } from "react";

/**
 * Reads one query-string parameter in the browser, without involving the server.
 *
 * `?category=`, `?type=` and `?mode=` used to be read from the page's `searchParams` prop, and
 * that single line opts a route out of the CDN cache: `/mutual-funds` and `/brokers` were
 * rendering per request (≈1.3 s) instead of being served cached (≈0.15 s). The components that
 * replaced that server code derive their view from this store instead, so the cached HTML always
 * carries the complete list and the browser narrows it.
 *
 * `useSyncExternalStore` is deliberate: during hydration React uses the server snapshot (null),
 * then re-renders with the real URL, so there is no mismatch against the cached HTML.
 */
const URL_CHANGED = "aajkamarket:url-changed";

function subscribeToUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_CHANGED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_CHANGED, onChange);
  };
}

export function useUrlParam(name: string): string | null {
  return useSyncExternalStore(
    subscribeToUrl,
    () => new URLSearchParams(window.location.search).get(name),
    () => null
  );
}

/**
 * Writes one parameter into the address bar without asking the server for the page again, then
 * tells the subscribers above that the URL moved. `history.pushState` fires no event of its own,
 * so the extra dispatch is what makes the chip repaint — and the browser Back button still works,
 * because the URL (not a second copy of it in `useState`) is the only source of truth.
 */
export function setUrlParam(pathname: string, name: string, value: string): void {
  const url = value ? `${pathname}?${name}=${encodeURIComponent(value)}` : pathname;
  window.history.pushState({}, "", url);
  window.dispatchEvent(new Event(URL_CHANGED));
}
