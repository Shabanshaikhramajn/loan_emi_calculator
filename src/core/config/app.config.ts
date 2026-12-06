/**
 * Application-wide tuning knobs.
 *
 * Anything that configures the app as a whole — not a business rule (those
 * live in each feature's domain) and not a visual detail (those live in
 * shared/constants) — belongs here, so it can be changed in exactly one place.
 */
export const APP_CONFIG = {
  /** Upper bound on persisted history entries; the oldest entries are dropped first. */
  MAX_HISTORY_ENTRIES: 50,
} as const;
