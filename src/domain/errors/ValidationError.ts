/**
 * Raised when a LoanInput fails one or more business rules.
 * Carries a field -> message map so the UI layer can show
 * per-field, actionable feedback instead of a single blob of text.
 */
export class ValidationError extends Error {
  readonly fieldErrors: Record<string, string>;

  constructor(fieldErrors: Record<string, string>) {
    super("Validation failed");
    this.name = "ValidationError";
    this.fieldErrors = fieldErrors;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}
