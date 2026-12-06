import { LOAN_LIMITS } from "../constants/loan.constants";
import { ValidationError } from "../errors/ValidationError";
import {
  hasErrors,
  LOAN_FIELDS,
  VALIDATION_CODE,
  type FieldErrors,
  type LoanField,
  type LoanInput,
  type ValidationIssue,
} from "./validation.types";

interface FieldRule {
  min: number;
  max: number;
  /** Whether fractional values are rejected. */
  integer: boolean;
}

/**
 * Rules are data, not branching code: supporting a new field means adding
 * one entry here, and `checkField` never changes (Open/Closed Principle).
 */
const FIELD_RULES: Readonly<Record<LoanField, FieldRule>> = {
  principal: { min: LOAN_LIMITS.MIN_PRINCIPAL, max: LOAN_LIMITS.MAX_PRINCIPAL, integer: false },
  annualInterestRate: { min: LOAN_LIMITS.MIN_RATE, max: LOAN_LIMITS.MAX_RATE, integer: false },
  tenureMonths: { min: LOAN_LIMITS.MIN_TENURE_MONTHS, max: LOAN_LIMITS.MAX_TENURE_MONTHS, integer: true },
};

/**
 * Owns every rule about what makes a loan request valid (Single
 * Responsibility). The UI uses `getErrors()` for live feedback and the
 * service uses `validate()` as the final guard — both run the same rules,
 * so they can never disagree.
 */
export class LoanValidator {
  /** Every violation, keyed by field. An empty object means the input is valid. */
  getErrors(input: LoanInput): FieldErrors {
    const errors: FieldErrors = {};
    for (const field of LOAN_FIELDS) {
      const issue = checkField(input[field], FIELD_RULES[field]);
      if (issue) errors[field] = issue;
    }
    return errors;
  }

  /** Throws a ValidationError listing every violation. */
  validate(input: LoanInput): void {
    const errors = this.getErrors(input);
    if (hasErrors(errors)) {
      throw new ValidationError(errors);
    }
  }
}

/** Applies one rule. Order matters: the most fundamental problem is reported first. */
function checkField(value: number, rule: FieldRule): ValidationIssue | null {
  if (!Number.isFinite(value) || value <= 0) return { code: VALIDATION_CODE.REQUIRED };
  if (rule.integer && !Number.isInteger(value)) return { code: VALIDATION_CODE.NOT_INTEGER };
  if (value < rule.min) return { code: VALIDATION_CODE.TOO_LOW, limit: rule.min };
  if (value > rule.max) return { code: VALIDATION_CODE.TOO_HIGH, limit: rule.max };
  return null;
}
