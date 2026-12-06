/** Prefix shared by every key this app writes, so it never collides with other apps on the same origin. */
const STORAGE_NAMESPACE = "loan-emi-calculator";

/**
 * Every persisted key, in one place.
 *
 * The version suffix lets a future release change a stored shape without
 * misreading data written by an older build — bump it and migrate.
 */
export const STORAGE_KEYS = {
  HISTORY: `${STORAGE_NAMESPACE}::history::v1`,
  THEME: `${STORAGE_NAMESPACE}::theme::v1`,
  LOCALE: `${STORAGE_NAMESPACE}::locale::v1`,
} as const;
