import { Loan } from "../../domain/entities/Loan";
import type { EMIResult } from "../../domain/entities/EMIResult";
import type { CalculationMethod } from "../../domain/constants";
import { LoanValidator, type LoanInput } from "../../domain/services/LoanValidator";
import { CalculationStrategyFactory } from "../factories/CalculationStrategyFactory";

export interface CalculationRequest extends LoanInput {
  method: CalculationMethod;
}

/**
 * Facade over validation, strategy selection and calculation. The
 * presentation layer only ever talks to this one entry point — it
 * depends on the LoanValidator abstraction-shaped contract, not on
 * any particular strategy implementation (Dependency Inversion).
 */
export class EMICalculatorService {
  private readonly validator: LoanValidator;

  constructor(validator: LoanValidator = new LoanValidator()) {
    this.validator = validator;
  }

  calculate(request: CalculationRequest): EMIResult {
    this.validator.validate(request);
    const loan = Loan.create(request.principal, request.annualInterestRate, request.tenureMonths);
    const strategy = CalculationStrategyFactory.create(request.method);
    return strategy.calculate(loan);
  }
}
