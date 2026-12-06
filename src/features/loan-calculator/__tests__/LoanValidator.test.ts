import { describe, expect, it } from "vitest";
import { LOAN_LIMITS } from "../domain/constants/loan.constants";
import { ValidationError } from "../domain/errors/ValidationError";
import { LoanValidator } from "../domain/validation/LoanValidator";
import { VALIDATION_CODE, type LoanInput } from "../domain/validation/validation.types";

const validator = new LoanValidator();
const VALID: LoanInput = { principal: 500_000, annualInterestRate: 8.5, tenureMonths: 60 };

describe("LoanValidator.getErrors", () => {
  it("returns no errors for a valid request", () => {
    expect(validator.getErrors(VALID)).toEqual({});
  });

  it("accepts values exactly on the limits (boundaries are inclusive)", () => {
    expect(
      validator.getErrors({
        principal: LOAN_LIMITS.MIN_PRINCIPAL,
        annualInterestRate: LOAN_LIMITS.MAX_RATE,
        tenureMonths: LOAN_LIMITS.MAX_TENURE_MONTHS,
      }),
    ).toEqual({});
  });

  it.each([Number.NaN, 0, -5000, Number.POSITIVE_INFINITY])("reports REQUIRED for principal %s", (principal) => {
    expect(validator.getErrors({ ...VALID, principal }).principal).toEqual({ code: VALIDATION_CODE.REQUIRED });
  });

  it("reports TOO_LOW / TOO_HIGH together with the violated limit", () => {
    expect(validator.getErrors({ ...VALID, principal: 999 }).principal).toEqual({
      code: VALIDATION_CODE.TOO_LOW,
      limit: LOAN_LIMITS.MIN_PRINCIPAL,
    });
    expect(validator.getErrors({ ...VALID, annualInterestRate: 75 }).annualInterestRate).toEqual({
      code: VALIDATION_CODE.TOO_HIGH,
      limit: LOAN_LIMITS.MAX_RATE,
    });
  });

  it("requires a whole number of months, checked before the range", () => {
    expect(validator.getErrors({ ...VALID, tenureMonths: 6.5 }).tenureMonths).toEqual({ code: VALIDATION_CODE.NOT_INTEGER });
    expect(validator.getErrors({ ...VALID, tenureMonths: 481 }).tenureMonths?.code).toBe(VALIDATION_CODE.TOO_HIGH);
  });

  it("allows fractional principal and rate (only tenure must be an integer)", () => {
    expect(validator.getErrors({ ...VALID, principal: 150_000.5, annualInterestRate: 7.25 })).toEqual({});
  });

  it("reports every failing field at once", () => {
    const errors = validator.getErrors({ principal: -1, annualInterestRate: 0, tenureMonths: 0 });
    expect(Object.keys(errors).sort()).toEqual(["annualInterestRate", "principal", "tenureMonths"]);
  });
});

describe("LoanValidator.validate", () => {
  it("does not throw for valid input", () => {
    expect(() => validator.validate(VALID)).not.toThrow();
  });

  it("throws a ValidationError carrying the field errors", () => {
    try {
      validator.validate({ ...VALID, principal: 10 });
      expect.unreachable("validate() should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fieldErrors.principal?.code).toBe(VALIDATION_CODE.TOO_LOW);
    }
  });
});
