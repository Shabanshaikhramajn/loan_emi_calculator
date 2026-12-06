import type { ILoanCalculationStrategy } from "../../domain/interfaces/ILoanCalculationStrategy";
import type { CalculationMethod } from "../../domain/constants";
import { ReducingBalanceStrategy } from "../strategies/ReducingBalanceStrategy";
import { FlatRateStrategy } from "../strategies/FlatRateStrategy";

type StrategyBuilder = () => ILoanCalculationStrategy;

/**
 * Factory pattern: centralizes the mapping from a method name to a
 * concrete strategy instance. Adding a new calculation method later
 * means adding one line to this registry, not editing every call site
 * that picks a strategy (Open/Closed Principle).
 */
export class CalculationStrategyFactory {
  private static readonly registry: Record<CalculationMethod, StrategyBuilder> = {
    reducing: () => new ReducingBalanceStrategy(),
    flat: () => new FlatRateStrategy(),
  };

  static create(method: CalculationMethod): ILoanCalculationStrategy {
    const builder = CalculationStrategyFactory.registry[method];
    if (!builder) {
      throw new Error(`Unsupported calculation method: ${method}`);
    }
    return builder();
  }

  static available(): CalculationMethod[] {
    return Object.keys(CalculationStrategyFactory.registry) as CalculationMethod[];
  }
}
