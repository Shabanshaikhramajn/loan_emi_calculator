import type { CalculationMethod } from "../constants";

/**
 * A persisted snapshot of a past EMI calculation, shown in the
 * history panel and re-loadable back into the calculator form.
 */
export interface HistoryRecord {
  id: string;
  createdAt: string;
  principal: number;
  annualInterestRate: number;
  tenureMonths: number;
  calculationMethod: CalculationMethod;
  emi: number;
  totalInterest: number;
  totalPayment: number;
}
