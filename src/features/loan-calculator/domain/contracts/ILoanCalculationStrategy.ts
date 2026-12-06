import type { CalculationMethod } from "../constants/loan.constants";
import type { EMIResult } from "../entities/EMIResult";
import type { Loan } from "../entities/Loan";

/**
 * Strategy pattern: every algorithm that turns a Loan into an EMIResult
 * implements this. New methods (e.g. step-up EMIs) plug in without touching
 * existing strategies or their callers (Open/Closed, Liskov Substitution).
 */
export interface ILoanCalculationStrategy {
  readonly method: CalculationMethod;
  calculate(loan: Loan): EMIResult;
}

/** Looks up the strategy for a method. Injected into the service, so tests can supply fakes. */
export type StrategyResolver = (method: CalculationMethod) => ILoanCalculationStrategy;
