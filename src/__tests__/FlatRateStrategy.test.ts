import { describe, expect, it } from "vitest";
import { Loan } from "../domain/entities/Loan";
import { FlatRateStrategy } from "../application/strategies/FlatRateStrategy";

describe("FlatRateStrategy", () => {
  const strategy = new FlatRateStrategy();

  it("computes interest on the original principal for the full tenure", () => {
    // P = 100000, rate = 12% annual, 12 months -> interest = 100000 * 0.12 * 1 = 12000
    const loan = Loan.create(100000, 12, 12);
    const result = strategy.calculate(loan);

    expect(result.totalInterest).toBeCloseTo(12000, 2);
    expect(result.totalPayment).toBeCloseTo(112000, 2);
    expect(result.emi).toBeCloseTo(112000 / 12, 2);
  });

  it("keeps a constant interest component across months", () => {
    const loan = Loan.create(300000, 10, 24);
    const result = strategy.calculate(loan);
    const interestComponents = new Set(result.schedule.map((entry) => entry.interestComponent));

    expect(interestComponents.size).toBe(1);
  });

  it("fully amortizes the principal: final balance is zero", () => {
    const loan = Loan.create(450000, 7.5, 36);
    const result = strategy.calculate(loan);
    const lastEntry = result.schedule[result.schedule.length - 1];

    expect(lastEntry.remainingBalance).toBe(0);
  });

  it("produces a higher total interest than reducing balance for the same inputs", async () => {
    const { ReducingBalanceStrategy } = await import("../application/strategies/ReducingBalanceStrategy");
    const reducing = new ReducingBalanceStrategy();

    const loan = Loan.create(500000, 10, 60);
    const flatResult = strategy.calculate(loan);
    const reducingResult = reducing.calculate(loan);

    expect(flatResult.totalInterest).toBeGreaterThan(reducingResult.totalInterest);
  });
});
