import { createContext } from "react";
import type { CalculationRequest } from "../../application/services/EMICalculatorService";
import type { CalculationMethod } from "../../domain/constants/loan.constants";
import type { EMIResult } from "../../domain/entities/EMIResult";
import type { FieldErrors } from "../../domain/validation/validation.types";
import type { LoanPreset, TenureUnit } from "../constants/form.constants";
import type { CalculatorFormState, FormField } from "./calculatorForm";
import type { CalculationSnapshot } from "./calculatorReducer";

export interface CalculatorContextValue {
  form: CalculatorFormState;
  /** Errors for fields the user has touched (what the UI should show). */
  errors: FieldErrors;
  isComplete: boolean;
  invalidSubmitCount: number;
  calculation: CalculationSnapshot | null;
  /** True when the form no longer matches the inputs behind the displayed result. */
  isStale: boolean;

  setField: (field: FormField, value: string) => void;
  setMethod: (method: CalculationMethod) => void;
  setTenureUnit: (unit: TenureUnit) => void;
  applyPreset: (preset: LoanPreset) => void;
  /** Validates and calculates; returns the result, or null if the form is invalid. */
  calculate: () => EMIResult | null;
  /** Loads a saved request into the form and shows its result straight away. */
  loadRequest: (request: CalculationRequest) => void;
  reset: () => void;
}

/**
 * Calculator state lives above the router, so form values and results
 * survive navigating to the History page and back.
 */
export const CalculatorContext = createContext<CalculatorContextValue | null>(null);
