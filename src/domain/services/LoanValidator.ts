import { ValidationError } from "../errors/ValidationError";
import { LOAN_LIMITS } from "../constants";

export interface LoanInput {
  principal: number;
  annualInterestRate: number;
  tenureMonths: number;
}

type LoanField = keyof LoanInput;

const INR = (value: number): string => `Rs. ${value.toLocaleString("en-IN")}`;

/**
 * LoanValidator owns every business rule about what makes a loan
 * request valid (Single Responsibility Principle). It is used two
 * ways: validate() for the final, pre-submit check (throws, aggregating
 * every error), and validateField() for live, per-keystroke feedback —
 * both share the same rule functions so the two can never disagree.
 */
export class LoanValidator {
  validate(input: LoanInput): void {
    const errors = this.collectErrors(input);
    if (Object.keys(errors).length > 0) {
      throw new ValidationError(errors);
    }
  }

  validateField(field: LoanField, input: LoanInput): string | null {
    return this.collectErrors(input)[field] ?? null;
  }

  private collectErrors(input: LoanInput): Partial<Record<LoanField, string>> {
    const errors: Partial<Record<LoanField, string>> = {};

    const principalError = this.checkPrincipal(input.principal);
    if (principalError) errors.principal = principalError;

    const rateError = this.checkRate(input.annualInterestRate);
    if (rateError) errors.annualInterestRate = rateError;

    const tenureError = this.checkTenure(input.tenureMonths);
    if (tenureError) errors.tenureMonths = tenureError;

    return errors;
  }

  private checkPrincipal(value: number): string | null {
    if (!Number.isFinite(value) || value <= 0) {
      return "Enter a valid loan amount.";
    }
    if (value < LOAN_LIMITS.MIN_PRINCIPAL) {
      return `Loan amount must be at least ${INR(LOAN_LIMITS.MIN_PRINCIPAL)}.`;
    }
    if (value > LOAN_LIMITS.MAX_PRINCIPAL) {
      return `Loan amount cannot exceed ${INR(LOAN_LIMITS.MAX_PRINCIPAL)}.`;
    }
    return null;
  }

  private checkRate(value: number): string | null {
    if (!Number.isFinite(value) || value <= 0) {
      return "Enter a valid interest rate.";
    }
    if (value < LOAN_LIMITS.MIN_RATE) {
      return `Interest rate must be at least ${LOAN_LIMITS.MIN_RATE}%.`;
    }
    if (value > LOAN_LIMITS.MAX_RATE) {
      return `Interest rate cannot exceed ${LOAN_LIMITS.MAX_RATE}%.`;
    }
    return null;
  }

  private checkTenure(value: number): string | null {
    if (!Number.isFinite(value) || value <= 0) {
      return "Enter a valid tenure.";
    }
    if (!Number.isInteger(value)) {
      return "Tenure must be a whole number of months.";
    }
    if (value < LOAN_LIMITS.MIN_TENURE_MONTHS) {
      return `Tenure must be at least ${LOAN_LIMITS.MIN_TENURE_MONTHS} month.`;
    }
    if (value > LOAN_LIMITS.MAX_TENURE_MONTHS) {
      return `Tenure cannot exceed ${LOAN_LIMITS.MAX_TENURE_MONTHS} months (${LOAN_LIMITS.MAX_TENURE_MONTHS / 12} years).`;
    }
    return null;
  }
}
