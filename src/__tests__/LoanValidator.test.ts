import { describe, expect, it } from "vitest";
import { LoanValidator } from "../domain/services/LoanValidator";
import { ValidationError } from "../domain/errors/ValidationError";

describe("LoanValidator", () => {
  const validator = new LoanValidator();
  const validInput = { principal: 500000, annualInterestRate: 8.5, tenureMonths: 60 };

  it("accepts a valid loan request without throwing", () => {
    expect(() => validator.validate(validInput)).not.toThrow();
  });

  it("rejects a principal below the minimum", () => {
    expect(() => validator.validate({ ...validInput, principal: 10 })).toThrow(ValidationError);
  });

  it("rejects a principal above the maximum", () => {
    expect(() => validator.validate({ ...validInput, principal: 10_000_000_000 })).toThrow(ValidationError);
  });

  it("rejects a non-finite or negative principal", () => {
    expect(() => validator.validate({ ...validInput, principal: Number.NaN })).toThrow(ValidationError);
    expect(() => validator.validate({ ...validInput, principal: -5000 })).toThrow(ValidationError);
  });

  it("rejects an interest rate outside the allowed range", () => {
    expect(() => validator.validate({ ...validInput, annualInterestRate: 0 })).toThrow(ValidationError);
    expect(() => validator.validate({ ...validInput, annualInterestRate: 75 })).toThrow(ValidationError);
  });

  it("rejects a non-integer or out-of-range tenure", () => {
    expect(() => validator.validate({ ...validInput, tenureMonths: 6.5 })).toThrow(ValidationError);
    expect(() => validator.validate({ ...validInput, tenureMonths: 0 })).toThrow(ValidationError);
    expect(() => validator.validate({ ...validInput, tenureMonths: 1000 })).toThrow(ValidationError);
  });

  it("aggregates every failing field in one error", () => {
    try {
      validator.validate({ principal: -1, annualInterestRate: 0, tenureMonths: 0 });
      throw new Error("expected validate() to throw");
    } catch (err) {
      expect(err).toBeInstanceOf(ValidationError);
      const validationError = err as ValidationError;
      expect(Object.keys(validationError.fieldErrors)).toEqual(
        expect.arrayContaining(["principal", "annualInterestRate", "tenureMonths"]),
      );
    }
  });

  it("validateField reports only the requested field, matching validate()", () => {
    const input = { ...validInput, principal: 10 };
    expect(validator.validateField("principal", input)).toBeTruthy();
    expect(validator.validateField("annualInterestRate", input)).toBeNull();
  });
});
