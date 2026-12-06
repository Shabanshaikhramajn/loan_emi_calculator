/**
 * Public API of the loan-calculator feature.
 *
 * Other parts of the app (pages, the composition root, other features) import
 * only from here — never from internal paths — so the feature's internals can
 * be reorganised freely. Think of it as the module's exported interface.
 */
import "./presentation/styles/calculator.css";

// Domain
export { CALCULATION_METHOD, CALCULATION_METHODS, LOAN_LIMITS } from "./domain/constants/loan.constants";
export type { CalculationMethod } from "./domain/constants/loan.constants";
export type { EMIResult } from "./domain/entities/EMIResult";
export type { LoanInput } from "./domain/validation/validation.types";

// Application
export { EMICalculatorService } from "./application/services/EMICalculatorService";
export type { CalculationRequest } from "./application/services/EMICalculatorService";

// Presentation
export { METHOD_LABEL_KEY } from "./presentation/constants/form.constants";
export type { LoanPreset } from "./presentation/constants/form.constants";
export { CalculatorProvider } from "./presentation/state/CalculatorProvider";
export { useCalculator } from "./presentation/state/useCalculator";
export { EMIForm } from "./presentation/components/EMIForm";
export { ResultsPanel } from "./presentation/components/ResultsPanel";
