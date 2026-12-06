import { describe, expect, it } from "vitest";
import { CalculationStrategyFactory } from "../application/factories/CalculationStrategyFactory";
import { FlatRateStrategy } from "../application/strategies/FlatRateStrategy";
import { ReducingBalanceStrategy } from "../application/strategies/ReducingBalanceStrategy";
import { CALCULATION_METHOD } from "../domain/constants/loan.constants";
import { Loan } from "../domain/entities/Loan";

const reducing = new ReducingBalanceStrategy();
const flat = new FlatRateStrategy();

describe("ReducingBalanceStrategy", () => {
  it("matches the textbook EMI for ₹1,00,000 at 12% for 12 months", () => {
    // r = 1% per month, n = 12 → EMI = 100000 × 0.01 × 1.01¹² / (1.01¹² − 1) ≈ 8,884.88
    const result = reducing.calculate(Loan.create(100_000, 12, 12));
    expect(result.emi).toBeCloseTo(8884.88, 2);
    expect(result.method).toBe(CALCULATION_METHOD.REDUCING);
  });

  it("produces one schedule row per month and ends with a zero balance", () => {
    const result = reducing.calculate(Loan.create(2_500_000, 8.5, 240));
    expect(result.schedule).toHaveLength(240);
    expect(result.schedule.at(-1)?.remainingBalance).toBe(0);
  });

  it("keeps totals consistent: payment = principal + interest ≈ EMI × months", () => {
    const result = reducing.calculate(Loan.create(750_000, 9.25, 84));
    expect(result.totalPayment).toBeCloseTo(750_000 + result.totalInterest, 1);
    expect(result.totalPayment).toBeCloseTo(result.emi * 84, 0);
  });

  it("repays exactly the principal across the schedule", () => {
    const result = reducing.calculate(Loan.create(1_234_567, 10.5, 37));
    const principalRepaid = result.schedule.reduce((sum, entry) => sum + entry.principalComponent, 0);
    expect(principalRepaid).toBeCloseTo(1_234_567, 0);
  });

  it("shifts payments from interest to principal over time", () => {
    const { schedule } = reducing.calculate(Loan.create(1_000_000, 10, 36));
    const first = schedule[0];
    const last = schedule.at(-1);
    expect(last?.interestComponent).toBeLessThan(first?.interestComponent ?? 0);
    expect(last?.principalComponent).toBeGreaterThan(first?.principalComponent ?? 0);
  });

  it("splits the principal equally when the rate is 0% (no divide-by-zero)", () => {
    const result = reducing.calculate(Loan.create(120_000, 0, 12));
    expect(result.emi).toBe(10_000);
    expect(result.totalInterest).toBe(0);
  });
});

describe("FlatRateStrategy", () => {
  it("charges interest on the original principal for the whole tenure", () => {
    // ₹1,00,000 × 12% × 1 year = ₹12,000 interest; (100000 + 12000) / 12 = ₹9,333.33 EMI
    const result = flat.calculate(Loan.create(100_000, 12, 12));
    expect(result.totalInterest).toBe(12_000);
    expect(result.totalPayment).toBe(112_000);
    expect(result.emi).toBeCloseTo(9333.33, 2);
    expect(result.method).toBe(CALCULATION_METHOD.FLAT);
  });

  it("keeps the interest component constant every month", () => {
    const { schedule } = flat.calculate(Loan.create(300_000, 10, 24));
    expect(new Set(schedule.map((entry) => entry.interestComponent)).size).toBe(1);
  });

  it("fully repays the principal by the final month", () => {
    const result = flat.calculate(Loan.create(450_000, 7.5, 36));
    expect(result.schedule.at(-1)?.remainingBalance).toBe(0);
  });

  it("costs more than reducing balance for the same inputs", () => {
    const loan = Loan.create(500_000, 10, 60);
    expect(flat.calculate(loan).totalInterest).toBeGreaterThan(reducing.calculate(loan).totalInterest);
  });
});

describe("CalculationStrategyFactory", () => {
  it("creates the strategy that matches each method", () => {
    expect(CalculationStrategyFactory.create(CALCULATION_METHOD.REDUCING)).toBeInstanceOf(ReducingBalanceStrategy);
    expect(CalculationStrategyFactory.create(CALCULATION_METHOD.FLAT)).toBeInstanceOf(FlatRateStrategy);
  });

  it("lists every registered method", () => {
    expect(CalculationStrategyFactory.availableMethods().sort()).toEqual(["flat", "reducing"]);
  });

  it("rejects unknown methods", () => {
    expect(() => CalculationStrategyFactory.create("balloon" as never)).toThrow(/Unsupported calculation method/);
  });
});
