/**
 * Global test setup (runs before every test file).
 *
 *  - Adds jest-dom matchers such as `toBeInTheDocument()`.
 *  - Stubs browser APIs jsdom doesn't implement (matchMedia, scrollTo, scrollIntoView).
 *  - Reports `prefers-reduced-motion: reduce` so count-up and exit animations
 *    resolve instantly — tests assert on final values, never mid-animation frames.
 *  - Resets the DOM, URL hash and storage between tests for full isolation.
 */
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { MEDIA_QUERY } from "@/shared/constants/ui.constants";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,
  value: (query: string): MediaQueryList =>
    ({
      matches: query === MEDIA_QUERY.REDUCED_MOTION,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }) as unknown as MediaQueryList,
});

window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.location.hash = "";
  document.body.style.overflow = "";
});
