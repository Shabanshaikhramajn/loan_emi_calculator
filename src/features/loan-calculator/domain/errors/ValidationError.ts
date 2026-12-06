import type { FieldErrors } from "../validation/validation.types";

/**
 * Thrown when a calculation is requested with invalid input. Carries every
 * failing field at once, so callers can show all problems in one pass.
 */
export class ValidationError extends Error {
  readonly fieldErrors: FieldErrors;

  constructor(fieldErrors: FieldErrors) {
    super("Loan input failed validation");
    this.name = "ValidationError";
    this.fieldErrors = fieldErrors;
    // Keeps `instanceof ValidationError` reliable when extending a built-in class.
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}
