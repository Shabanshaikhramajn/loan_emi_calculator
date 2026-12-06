/** The three numbers that define a loan, in the units the domain works in. */
export interface LoanInput {
  principal: number;
  /** Annual rate as a percentage, e.g. 8.5 for 8.5%. */
  annualInterestRate: number;
  tenureMonths: number;
}

export type LoanField = keyof LoanInput;

export const LOAN_FIELDS: readonly LoanField[] = ["principal", "annualInterestRate", "tenureMonths"];

/** What can be wrong with a single field. */
export const VALIDATION_CODE = {
  REQUIRED: "required",
  NOT_INTEGER: "notInteger",
  TOO_LOW: "tooLow",
  TOO_HIGH: "tooHigh",
} as const;

export type ValidationCode = (typeof VALIDATION_CODE)[keyof typeof VALIDATION_CODE];

/**
 * A machine-readable validation failure.
 *
 * The domain reports *what* is wrong (a code, plus the limit involved); the
 * presentation layer decides *how* to say it, in the user's language. This
 * keeps business rules free of UI copy and makes localization trivial.
 */
export interface ValidationIssue {
  readonly code: ValidationCode;
  /** The violated bound, for TOO_LOW / TOO_HIGH. */
  readonly limit?: number;
}

export type FieldErrors = Partial<Record<LoanField, ValidationIssue>>;

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
