/** Number of decimal places money is rounded to (rupees and paise). */
const MONEY_DECIMALS = 2;
const MONEY_FACTOR = 10 ** MONEY_DECIMALS;

/**
 * Rounds to 2 decimal places, correcting binary floating-point drift
 * (e.g. 1.005 would otherwise round down to 1.00).
 */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * MONEY_FACTOR) / MONEY_FACTOR;
}

/** Constrains `value` to the inclusive range [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
