/**
 * Business rules for an acceptable loan request.
 *
 * These are product decisions, not UI details: validation, slider ranges,
 * hint text and tests all derive from this single source of truth.
 */
export const LOAN_LIMITS = {
  MIN_PRINCIPAL: 1_000,
  MAX_PRINCIPAL: 1_000_000_000,
  MIN_RATE: 0.1,
  MAX_RATE: 50,
  MIN_TENURE_MONTHS: 1,
  MAX_TENURE_MONTHS: 480,
} as const;

/** Supported ways of computing an EMI (see the Strategy implementations). */
export const CALCULATION_METHOD = {
  REDUCING: "reducing",
  FLAT: "flat",
} as const;

export type CalculationMethod = (typeof CALCULATION_METHOD)[keyof typeof CALCULATION_METHOD];

export const CALCULATION_METHODS: readonly CalculationMethod[] = [CALCULATION_METHOD.REDUCING, CALCULATION_METHOD.FLAT];

/** Divisor that turns a percentage (8.5) into a fraction (0.085). */
export const PERCENT_DIVISOR = 100;
