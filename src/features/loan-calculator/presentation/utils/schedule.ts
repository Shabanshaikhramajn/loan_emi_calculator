import { round2 } from "@/core/utils/math";
import { MONTHS_PER_YEAR } from "@/core/utils/time";
import type { AmortizationEntry } from "../../domain/entities/EMIResult";

export interface YearlySummary {
  year: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

/**
 * Groups a monthly schedule into loan years (months 1–12 → year 1, …).
 * A final partial year (e.g. a 30-month loan's last 6 months) gets its own row.
 */
export function summarizeByYear(schedule: readonly AmortizationEntry[]): YearlySummary[] {
  const years: YearlySummary[] = [];

  for (let start = 0; start < schedule.length; start += MONTHS_PER_YEAR) {
    const months = schedule.slice(start, start + MONTHS_PER_YEAR);
    years.push({
      year: start / MONTHS_PER_YEAR + 1,
      principalPaid: round2(months.reduce((sum, entry) => sum + entry.principalComponent, 0)),
      interestPaid: round2(months.reduce((sum, entry) => sum + entry.interestComponent, 0)),
      closingBalance: months[months.length - 1]?.remainingBalance ?? 0,
    });
  }

  return years;
}
