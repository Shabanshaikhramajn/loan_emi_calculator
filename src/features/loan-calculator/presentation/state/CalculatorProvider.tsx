import { useCallback, useMemo, useReducer } from "react";
import type { ReactNode } from "react";
import type { CalculationRequest, EMICalculatorService } from "../../application/services/EMICalculatorService";
import type { CalculationMethod } from "../../domain/constants/loan.constants";
import type { EMIResult } from "../../domain/entities/EMIResult";
import { ValidationError } from "../../domain/errors/ValidationError";
import { hasErrors, type FieldErrors, type LoanField } from "../../domain/validation/validation.types";
import type { LoanPreset, TenureUnit } from "../constants/form.constants";
import {
  formFromPreset,
  formFromRequest,
  isFormComplete,
  isSameRequest,
  toCalculationRequest,
  type FormField,
} from "./calculatorForm";
import { CalculatorContext, type CalculatorContextValue } from "./CalculatorContext";
import { CALCULATOR_ACTION, calculatorReducer, INITIAL_CALCULATOR_STATE } from "./calculatorReducer";

interface CalculatorProviderProps {
  /** Injected by the composition root — this feature never constructs its own dependencies. */
  service: EMICalculatorService;
  /** Called after every successful user-initiated calculation (the app uses it to record history). */
  onCalculated?: (request: CalculationRequest, result: EMIResult) => void;
  children: ReactNode;
}

/** Keeps only the errors for fields the user has interacted with. */
function pickTouched(errors: FieldErrors, touched: Partial<Record<LoanField, boolean>>): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([field]) => touched[field as LoanField])) as FieldErrors;
}

/**
 * Owns the calculator's state machine (via a pure reducer) and exposes
 * intent-revealing actions to the UI. Errors are *derived* from the current
 * form on every render rather than stored, so they can never go out of sync.
 */
export function CalculatorProvider({ service, onCalculated, children }: CalculatorProviderProps) {
  const [state, dispatch] = useReducer(calculatorReducer, INITIAL_CALCULATOR_STATE);
  const { form, touched, calculation, invalidSubmitCount } = state;

  const request = useMemo(() => toCalculationRequest(form), [form]);
  const allErrors = useMemo(() => service.getErrors(request), [service, request]);
  const visibleErrors = useMemo(() => pickTouched(allErrors, touched), [allErrors, touched]);
  const isStale = calculation !== null && !isSameRequest(calculation.request, request);

  const setField = useCallback((field: FormField, value: string) => {
    dispatch({ type: CALCULATOR_ACTION.FIELD_CHANGED, field, value });
  }, []);

  const setMethod = useCallback((method: CalculationMethod) => {
    dispatch({ type: CALCULATOR_ACTION.METHOD_CHANGED, method });
  }, []);

  const setTenureUnit = useCallback((unit: TenureUnit) => {
    dispatch({ type: CALCULATOR_ACTION.TENURE_UNIT_CHANGED, unit });
  }, []);

  const applyPreset = useCallback((preset: LoanPreset) => {
    dispatch({ type: CALCULATOR_ACTION.FORM_REPLACED, form: formFromPreset(preset) });
  }, []);

  const calculate = useCallback((): EMIResult | null => {
    if (hasErrors(allErrors)) {
      dispatch({ type: CALCULATOR_ACTION.SUBMIT_REJECTED });
      return null;
    }
    const result = service.calculate(request);
    dispatch({ type: CALCULATOR_ACTION.CALCULATED, request, result });
    onCalculated?.(request, result);
    return result;
  }, [allErrors, onCalculated, request, service]);

  const loadRequest = useCallback(
    (saved: CalculationRequest) => {
      dispatch({ type: CALCULATOR_ACTION.FORM_REPLACED, form: formFromRequest(saved) });
      try {
        // Recalculate (without onCalculated) so results show immediately and no duplicate history entry is created.
        dispatch({ type: CALCULATOR_ACTION.CALCULATED, request: saved, result: service.calculate(saved) });
      } catch (error) {
        // A saved entry can become invalid if business limits change; the form is still loaded for editing.
        if (!(error instanceof ValidationError)) throw error;
      }
    },
    [service],
  );

  const reset = useCallback(() => dispatch({ type: CALCULATOR_ACTION.RESET }), []);

  const value = useMemo<CalculatorContextValue>(
    () => ({
      form,
      errors: visibleErrors,
      isComplete: isFormComplete(form),
      invalidSubmitCount,
      calculation,
      isStale,
      setField,
      setMethod,
      setTenureUnit,
      applyPreset,
      calculate,
      loadRequest,
      reset,
    }),
    [
      form,
      visibleErrors,
      invalidSubmitCount,
      calculation,
      isStale,
      setField,
      setMethod,
      setTenureUnit,
      applyPreset,
      calculate,
      loadRequest,
      reset,
    ],
  );

  return <CalculatorContext.Provider value={value}>{children}</CalculatorContext.Provider>;
}
