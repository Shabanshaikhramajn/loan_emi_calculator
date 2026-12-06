import { useCallback, useMemo, useState } from "react";
import { useServices } from "./useServices";
import { LoanValidator } from "../../domain/services/LoanValidator";
import type { LoanInput } from "../../domain/services/LoanValidator";
import { ValidationError } from "../../domain/errors/ValidationError";
import { EMIResult } from "../../domain/entities/EMIResult";
import type { CalculationMethod } from "../../domain/constants";

export type TenureUnit = "years" | "months";

export interface EMIFormState {
  principal: string;
  annualInterestRate: string;
  tenureMonths: string;
  tenureUnit: TenureUnit;
  method: CalculationMethod;
}

const INITIAL_STATE: EMIFormState = {
  principal: "",
  annualInterestRate: "",
  tenureMonths: "",
  tenureUnit: "years",
  method: "reducing",
};

function toMonths(state: EMIFormState): number {
  const value = Number(state.tenureMonths);
  return state.tenureUnit === "years" ? Math.round(value * 12) : Math.round(value);
}

function toLoanInput(state: EMIFormState): LoanInput {
  return {
    principal: Number(state.principal),
    annualInterestRate: Number(state.annualInterestRate),
    tenureMonths: toMonths(state),
  };
}

/**
 * Presentation-layer hook: owns form state and wires it to the
 * injected EMICalculatorService / HistoryService. Validation errors
 * and calculation are kept separate from the components that render
 * them, so EMIForm and ResultsPanel stay dumb/presentational.
 */
export function useEMICalculator(onRecorded?: () => void) {
  const { calculatorService, historyService } = useServices();
  const validator = useMemo(() => new LoanValidator(), []);

  const [form, setForm] = useState<EMIFormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof LoanInput, string>>>({});
  const [result, setResult] = useState<EMIResult | null>(null);
  const [touched, setTouched] = useState<Partial<Record<keyof LoanInput, boolean>>>({});

  const setField = useCallback(
    <K extends keyof EMIFormState>(key: K, value: EMIFormState[K]) => {
      setForm((prev) => {
        const next = { ...prev, [key]: value };
        const fieldToValidate: keyof LoanInput | null =
          key === "tenureUnit" ? "tenureMonths" : (key as keyof LoanInput);

        if (fieldToValidate === "principal" || fieldToValidate === "annualInterestRate" || fieldToValidate === "tenureMonths") {
          const fieldError = validator.validateField(fieldToValidate, toLoanInput(next));
          setErrors((prevErrors) => {
            const copy = { ...prevErrors };
            if (fieldError) {
              copy[fieldToValidate] = fieldError;
            } else {
              delete copy[fieldToValidate];
            }
            return copy;
          });
          setTouched((prev2) => ({ ...prev2, [fieldToValidate]: true }));
        }
        return next;
      });
    },
    [validator],
  );

  const isComplete = form.principal !== "" && form.annualInterestRate !== "" && form.tenureMonths !== "";
  const isValid = isComplete && Object.keys(errors).length === 0;

  const calculate = useCallback(() => {
    const request = { ...toLoanInput(form), method: form.method };
    try {
      const emiResult = calculatorService.calculate(request);
      setResult(emiResult);
      setErrors({});
      historyService.record({
        principal: request.principal,
        annualInterestRate: request.annualInterestRate,
        tenureMonths: request.tenureMonths,
        calculationMethod: request.method,
        emi: emiResult.emi,
        totalInterest: emiResult.totalInterest,
        totalPayment: emiResult.totalPayment,
      });
      onRecorded?.();
      return emiResult;
    } catch (err) {
      if (err instanceof ValidationError) {
        setErrors(err.fieldErrors as Partial<Record<keyof LoanInput, string>>);
        setTouched({ principal: true, annualInterestRate: true, tenureMonths: true });
      }
      return null;
    }
  }, [form, calculatorService, historyService, onRecorded]);

  const reset = useCallback(() => {
    setForm(INITIAL_STATE);
    setErrors({});
    setTouched({});
    setResult(null);
  }, []);

  const loadFromRecord = useCallback(
    (record: { principal: number; annualInterestRate: number; tenureMonths: number; calculationMethod: CalculationMethod }) => {
      setForm({
        principal: String(record.principal),
        annualInterestRate: String(record.annualInterestRate),
        tenureMonths: String(record.tenureMonths),
        tenureUnit: "months",
        method: record.calculationMethod,
      });
      setErrors({});
      setTouched({});
    },
    [],
  );

  return { form, errors, touched, result, isValid, isComplete, setField, calculate, reset, loadFromRecord };
}
