/**
 * One row of a loan's amortization schedule.
 */
export interface AmortizationEntry {
  month: number;
  principalComponent: number;
  interestComponent: number;
  remainingBalance: number;
}

/**
 * The outcome of running a loan through a calculation strategy:
 * the monthly installment, the totals, and the full schedule.
 */
export class EMIResult {
  readonly emi: number;
  readonly totalInterest: number;
  readonly totalPayment: number;
  readonly schedule: AmortizationEntry[];

  constructor(emi: number, totalInterest: number, totalPayment: number, schedule: AmortizationEntry[]) {
    this.emi = emi;
    this.totalInterest = totalInterest;
    this.totalPayment = totalPayment;
    this.schedule = schedule;
  }
}
