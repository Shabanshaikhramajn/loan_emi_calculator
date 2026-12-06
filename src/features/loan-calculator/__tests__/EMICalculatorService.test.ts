import { describe, expect, it, vi } from "vitest";
import { EMICalculatorService } from "../application/services/EMICalculatorService";
import { CALCULATION_METHOD } from "../domain/constants/loan.constants";
import type { ILoanCalculationStrategy } from "../domain/contracts/ILoanCalculationStrategy";
import { EMIResult } from "../domain/entities/EMIResult";
import { ValidationError } from "../domain/errors/ValidationError";

const VALID_REQUEST = { principal: 1_500_000, annualInterestRate: 9, tenureMonths: 180, method: CALCULATION_METHOD.REDUCING };

describe("EMICalculatorService (with real strategies)", () => {
  const service = new EMICalculatorService();

  it("returns a complete result for a valid request", () => {
    const result = service.calculate(VALID_REQUEST);
    expect(result.emi).toBeGreaterThan(0);
    expect(result.schedule).toHaveLength(180);
    expect(result.totalPayment).toBeCloseTo(1_500_000 + result.totalInterest, 1);
  });

  it("throws ValidationError for invalid input", () => {
    expect(() => service.calculate({ ...VALID_REQUEST, principal: -100 })).toThrow(ValidationError);
  });

  it("produces a different EMI per method", () => {
    const reducing = service.calculate({ ...VALID_REQUEST, method: CALCULATION_METHOD.REDUCING });
    const flat = service.calculate({ ...VALID_REQUEST, method: CALCULATION_METHOD.FLAT });
    expect(flat.emi).toBeGreaterThan(reducing.emi);
  });

  it("exposes non-throwing validation for live form feedback", () => {
    expect(service.getErrors(VALID_REQUEST)).toEqual({});
    expect(service.getErrors({ ...VALID_REQUEST, tenureMonths: 0 }).tenureMonths).toBeDefined();
  });
});

describe("EMICalculatorService (dependency injection)", () => {
  it("delegates to whichever strategy the injected resolver returns", () => {
    const fakeResult = new EMIResult(CALCULATION_METHOD.FLAT, 1, 2, 3, []);
    const fakeStrategy: ILoanCalculationStrategy = { method: CALCULATION_METHOD.FLAT, calculate: vi.fn(() => fakeResult) };
    const resolver = vi.fn(() => fakeStrategy);
    const service = new EMICalculatorService(undefined, resolver);

    const result = service.calculate({ ...VALID_REQUEST, method: CALCULATION_METHOD.FLAT });

    expect(resolver).toHaveBeenCalledWith(CALCULATION_METHOD.FLAT);
    expect(fakeStrategy.calculate).toHaveBeenCalledOnce();
    expect(result).toBe(fakeResult);
  });

  it("never reaches the strategy when validation fails", () => {
    const resolver = vi.fn();
    const service = new EMICalculatorService(undefined, resolver);

    expect(() => service.calculate({ ...VALID_REQUEST, annualInterestRate: 0 })).toThrow(ValidationError);
    expect(resolver).not.toHaveBeenCalled();
  });
});
