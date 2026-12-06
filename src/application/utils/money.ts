/** Rounds to 2 decimal places, correcting for binary floating-point drift. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
