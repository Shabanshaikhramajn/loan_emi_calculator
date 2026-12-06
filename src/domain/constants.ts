/**
 * Domain-level business rules and lookup data.
 * These are pure business constants — no framework or storage concerns.
 */

export const LOAN_LIMITS = {
  MIN_PRINCIPAL: 1_000,
  MAX_PRINCIPAL: 1_000_000_000,
  MIN_RATE: 0.1,
  MAX_RATE: 50,
  MIN_TENURE_MONTHS: 1,
  MAX_TENURE_MONTHS: 480,
} as const;

export const CALCULATION_METHODS = [
  { value: "reducing", label: "Reducing balance" },
  { value: "flat", label: "Flat rate" },
] as const;

export type CalculationMethod = (typeof CALCULATION_METHODS)[number]["value"];
