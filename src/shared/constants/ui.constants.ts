/**
 * UI timing and layout constants.
 *
 * Durations that JavaScript waits on (e.g. "remove the item after its exit
 * animation") must match the matching CSS animation — those pairs are noted.
 */
export const ANIMATION_MS = {
  /** Count-up duration for headline numbers (EMI, totals). */
  COUNT_UP: 800,
  /** Must match `--duration-exit` used by `.history-item--leaving`. */
  HISTORY_EXIT: 280,
  /** Must match `--duration-exit` used by `.toast--leaving`. */
  TOAST_EXIT: 280,
} as const;

export const TOAST_CONFIG = {
  /** How long a notification stays before auto-dismissing (paused on hover/focus). */
  DURATION_MS: 4500,
  /** Older notifications are dropped beyond this many. */
  MAX_VISIBLE: 3,
} as const;

export const BREAKPOINT_PX = {
  /** Below this width the two-column calculator stacks into one column. */
  STACKED_LAYOUT: 860,
} as const;

export const MEDIA_QUERY = {
  REDUCED_MOTION: "(prefers-reduced-motion: reduce)",
  STACKED_LAYOUT: `(max-width: ${BREAKPOINT_PX.STACKED_LAYOUT}px)`,
} as const;

export const KEYBOARD_KEY = {
  ESCAPE: "Escape",
  TAB: "Tab",
  ARROW_LEFT: "ArrowLeft",
  ARROW_RIGHT: "ArrowRight",
  ARROW_UP: "ArrowUp",
  ARROW_DOWN: "ArrowDown",
  HOME: "Home",
  END: "End",
} as const;

/**
 * Cap for stagger indices: lists animate in one after another, but long lists
 * (a 240-row schedule) shouldn't make the last row wait seconds to appear.
 */
export const MAX_STAGGER_INDEX = 12;
