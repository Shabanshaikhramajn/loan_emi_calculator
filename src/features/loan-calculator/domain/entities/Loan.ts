import { MONTHS_PER_YEAR } from "@/core/utils/time";
import { PERCENT_DIVISOR } from "../constants/loan.constants";
import type { LoanInput } from "../validation/validation.types";

/**
 * Immutable value object describing the terms of a loan.
 *
 * It deliberately does not validate itself — validation is LoanValidator's
 * job (Single Responsibility). The private constructor forces creation
 * through the named factory methods.
 */
export class Loan {
  readonly principal: number;
  readonly annualInterestRate: number;
  readonly tenureMonths: number;

  private constructor(principal: number, annualInterestRate: number, tenureMonths: number) {
    this.principal = principal;
    this.annualInterestRate = annualInterestRate;
    this.tenureMonths = tenureMonths;
  }

  static create(principal: number, annualInterestRate: number, tenureMonths: number): Loan {
    return new Loan(principal, annualInterestRate, tenureMonths);
  }

  static fromInput(input: LoanInput): Loan {
    return new Loan(input.principal, input.annualInterestRate, input.tenureMonths);
  }

  /** Monthly rate as a fraction: 12% a year → 0.01 a month. */
  get monthlyInterestRate(): number {
    return this.annualInterestRate / MONTHS_PER_YEAR / PERCENT_DIVISOR;
  }
}
