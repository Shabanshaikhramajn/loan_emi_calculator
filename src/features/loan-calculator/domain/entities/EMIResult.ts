import type { CalculationMethod } from "../constants/loan.constants";

/** One month in the repayment schedule. */
export interface AmortizationEntry {
  month: number;
  principalComponent: number;
  interestComponent: number;
  /** Outstanding principal after this month's payment. */
  remainingBalance: number;
}

/** Everything a calculation produces: the instalment, the totals and the full schedule. */
export class EMIResult {
  readonly method: CalculationMethod;
  readonly emi: number;
  readonly totalInterest: number;
  readonly totalPayment: number;
  readonly schedule: readonly AmortizationEntry[];

  constructor(
    method: CalculationMethod,
    emi: number,
    totalInterest: number,
    totalPayment: number,
    schedule: readonly AmortizationEntry[],
  ) {
    this.method = method;
    this.emi = emi;
    this.totalInterest = totalInterest;
    this.totalPayment = totalPayment;
    this.schedule = schedule;
  }
}
