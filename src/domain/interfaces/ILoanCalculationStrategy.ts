import type { Loan } from "../entities/Loan";
import type { EMIResult } from "../entities/EMIResult";
import type { CalculationMethod } from "../constants";

/**
 * Strategy pattern: any algorithm for turning a Loan into an EMIResult
 * implements this. New calculation methods (e.g. step-up EMIs) can be
 * added later without touching existing strategies or their consumers
 * (Open/Closed Principle).
 */
export interface ILoanCalculationStrategy {
  readonly name: CalculationMethod;
  calculate(loan: Loan): EMIResult;
}
