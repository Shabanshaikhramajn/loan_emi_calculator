import type { AmortizationEntry } from "../../domain/entities/EMIResult";
import { round2 } from "../../application/utils/money";

export interface YearlySummary {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

/** Groups a monthly amortization schedule into yearly summary rows. */
export function summarizeByYear(schedule: AmortizationEntry[]): YearlySummary[] {
  const years: YearlySummary[] = [];

  for (let i = 0; i < schedule.length; i += 12) {
    const chunk = schedule.slice(i, i + 12);
    const principalPaid = chunk.reduce((sum, entry) => sum + entry.principalComponent, 0);
    const interestPaid = chunk.reduce((sum, entry) => sum + entry.interestComponent, 0);
    const endingBalance = chunk[chunk.length - 1]?.remainingBalance ?? 0;

    years.push({
      year: Math.floor(i / 12) + 1,
      principalPaid: round2(principalPaid),
      interestPaid: round2(interestPaid),
      endingBalance,
    });
  }

  return years;
}
