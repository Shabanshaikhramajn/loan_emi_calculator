import type { CalculationMethod } from "../../domain/constants/loan.constants";
import type { StrategyResolver } from "../../domain/contracts/ILoanCalculationStrategy";
import type { EMIResult } from "../../domain/entities/EMIResult";
import { Loan } from "../../domain/entities/Loan";
import { LoanValidator } from "../../domain/validation/LoanValidator";
import type { FieldErrors, LoanInput } from "../../domain/validation/validation.types";
import { CalculationStrategyFactory } from "../factories/CalculationStrategyFactory";

export interface CalculationRequest extends LoanInput {
  method: CalculationMethod;
}

const defaultStrategyResolver: StrategyResolver = (method) => CalculationStrategyFactory.create(method);

/**
 * Facade over validation, strategy selection and calculation — the only
 * entry point the UI uses for loan maths.
 *
 * Both collaborators are injected (Dependency Inversion), with sensible
 * defaults, so tests can pass a fake strategy and assert on exactly what
 * the service does.
 */
export class EMICalculatorService {
  private readonly validator: LoanValidator;
  private readonly resolveStrategy: StrategyResolver;

  constructor(validator: LoanValidator = new LoanValidator(), resolveStrategy: StrategyResolver = defaultStrategyResolver) {
    this.validator = validator;
    this.resolveStrategy = resolveStrategy;
  }

  /** Non-throwing validation, for live per-field feedback in the form. */
  getErrors(input: LoanInput): FieldErrors {
    return this.validator.getErrors(input);
  }

  /** Validates, picks the strategy for `request.method`, and computes the result. */
  calculate(request: CalculationRequest): EMIResult {
    this.validator.validate(request);
    return this.resolveStrategy(request.method).calculate(Loan.fromInput(request));
  }
}
