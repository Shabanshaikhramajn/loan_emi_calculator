import { CALCULATION_METHOD, type CalculationMethod } from "../../domain/constants/loan.constants";
import type { ILoanCalculationStrategy } from "../../domain/contracts/ILoanCalculationStrategy";
import { FlatRateStrategy } from "../strategies/FlatRateStrategy";
import { ReducingBalanceStrategy } from "../strategies/ReducingBalanceStrategy";

type StrategyBuilder = () => ILoanCalculationStrategy;

/**
 * Factory pattern: the single place that maps a method name to a concrete
 * strategy. Adding a method means adding one registry entry — no call site
 * changes (Open/Closed Principle).
 */
export class CalculationStrategyFactory {
  private static readonly registry: Readonly<Record<CalculationMethod, StrategyBuilder>> = {
    [CALCULATION_METHOD.REDUCING]: () => new ReducingBalanceStrategy(),
    [CALCULATION_METHOD.FLAT]: () => new FlatRateStrategy(),
  };

  static create(method: CalculationMethod): ILoanCalculationStrategy {
    const build = CalculationStrategyFactory.registry[method];
    if (!build) {
      throw new Error(`Unsupported calculation method: ${String(method)}`);
    }
    return build();
  }

  static availableMethods(): CalculationMethod[] {
    return Object.keys(CalculationStrategyFactory.registry) as CalculationMethod[];
  }
}
