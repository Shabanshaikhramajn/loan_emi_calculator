import { describe, expect, it } from "vitest";
import { EMICalculatorService } from "../application/services/EMICalculatorService";
import { ValidationError } from "../domain/errors/ValidationError";

describe("EMICalculatorService", () => {
  const service = new EMICalculatorService();

  it("returns a full EMI result for a valid request", () => {
    const result = service.calculate({
      principal: 1500000,
      annualInterestRate: 9,
      tenureMonths: 180,
      method: "reducing",
    });

    expect(result.emi).toBeGreaterThan(0);
    expect(result.totalInterest).toBeGreaterThan(0);
    expect(result.totalPayment).toBeCloseTo(1500000 + result.totalInterest, 1);
    expect(result.schedule).toHaveLength(180);
  });

  it("throws ValidationError and never reaches calculation for invalid input", () => {
    expect(() =>
      service.calculate({
        principal: -100,
        annualInterestRate: 9,
        tenureMonths: 180,
        method: "reducing",
      }),
    ).toThrow(ValidationError);
  });

  it("produces a different EMI depending on the chosen method", () => {
    const base = { principal: 400000, annualInterestRate: 11, tenureMonths: 48 };
    const reducing = service.calculate({ ...base, method: "reducing" });
    const flat = service.calculate({ ...base, method: "flat" });

    expect(reducing.emi).not.toBeCloseTo(flat.emi, 0);
  });
});
