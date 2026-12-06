import { describe, expect, it } from "vitest";
import { CalculationStrategyFactory } from "../application/factories/CalculationStrategyFactory";
import { ReducingBalanceStrategy } from "../application/strategies/ReducingBalanceStrategy";
import { FlatRateStrategy } from "../application/strategies/FlatRateStrategy";

describe("CalculationStrategyFactory", () => {
  it("creates a ReducingBalanceStrategy for 'reducing'", () => {
    expect(CalculationStrategyFactory.create("reducing")).toBeInstanceOf(ReducingBalanceStrategy);
  });

  it("creates a FlatRateStrategy for 'flat'", () => {
    expect(CalculationStrategyFactory.create("flat")).toBeInstanceOf(FlatRateStrategy);
  });

  it("lists every registered method", () => {
    expect(CalculationStrategyFactory.available().sort()).toEqual(["flat", "reducing"]);
  });
});
