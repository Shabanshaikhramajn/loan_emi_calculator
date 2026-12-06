import { useCallback, useSyncExternalStore } from "react";

const CHANGE_EVENT = "change";

function supportsMatchMedia(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

/**
 * Live boolean for a CSS media query, e.g. `useMediaQuery("(max-width: 860px)")`.
 * Returns `false` where `matchMedia` is unavailable (server rendering, old test DOMs).
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supportsMatchMedia()) return () => undefined;
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener(CHANGE_EVENT, onChange);
      return () => mediaQueryList.removeEventListener(CHANGE_EVENT, onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => supportsMatchMedia() && window.matchMedia(query).matches, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
