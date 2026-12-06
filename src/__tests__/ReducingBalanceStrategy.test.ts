import { describe, expect, it } from "vitest";
import { Loan } from "../domain/entities/Loan";
import { ReducingBalanceStrategy } from "../application/strategies/ReducingBalanceStrategy";

describe("ReducingBalanceStrategy", () => {
  const strategy = new ReducingBalanceStrategy();

  it("matches the standard amortization formula for a known case", () => {
    // P = 100000, annual rate = 12% -> monthly rate = 1%, n = 12 months
    const loan = Loan.create(100000, 12, 12);
    const result = strategy.calculate(loan);

    // EMI = P * r * (1+r)^n / ((1+r)^n - 1), computed independently:
    expect(result.emi).toBeCloseTo(8884.88, 1);
    expect(result.schedule).toHaveLength(12);
  });

  it("fully amortizes the loan: final balance is zero", () => {
    const loan = Loan.create(2500000, 8.5, 240);
    const result = strategy.calculate(loan);
    const lastEntry = result.schedule[result.schedule.length - 1];

    expect(lastEntry.remainingBalance).toBe(0);
    expect(result.schedule).toHaveLength(240);
  });

  it("keeps totals internally consistent", () => {
    const loan = Loan.create(750000, 9.25, 84);
    const result = strategy.calculate(loan);

    expect(result.totalPayment).toBeCloseTo(result.totalInterest + 750000, 1);
    expect(result.totalPayment).toBeCloseTo(result.emi * 84, 0);
  });

  it("falls back to equal installments when the rate is zero", () => {
    const loan = Loan.create(120000, 0, 12);
    const result = strategy.calculate(loan);

    expect(result.emi).toBeCloseTo(10000, 2);
    expect(result.totalInterest).toBeCloseTo(0, 2);
  });

  it("has interest decrease and principal increase over the schedule", () => {
    const loan = Loan.create(1000000, 10, 36);
    const result = strategy.calculate(loan);
    const first = result.schedule[0];
    const last = result.schedule[result.schedule.length - 1];

    expect(last.interestComponent).toBeLessThan(first.interestComponent);
    expect(last.principalComponent).toBeGreaterThan(first.principalComponent);
  });
});
