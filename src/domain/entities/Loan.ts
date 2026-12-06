/**
 * Loan is an immutable value object describing the terms of a loan.
 * It never validates itself — validation is a separate concern owned
 * by LoanValidator (Single Responsibility Principle). By the time a
 * Loan exists, its inputs are assumed trustworthy.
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

  /** Monthly interest rate as a decimal fraction (e.g. 10% annual -> 0.00833). */
  get monthlyInterestRate(): number {
    return this.annualInterestRate / 12 / 100;
  }
}
