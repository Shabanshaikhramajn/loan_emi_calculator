/**
 * Infrastructure-specific configuration: storage keys, limits that
 * belong to *how* we persist data rather than the business rules
 * themselves.
 */
export const STORAGE_KEYS = {
  HISTORY: "loan-emi-calculator::history::v1",
  THEME: "loan-emi-calculator::theme::v1",
} as const;

export const MAX_HISTORY_ENTRIES = 50;
