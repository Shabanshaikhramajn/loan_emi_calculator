import { describe, expect, it } from "vitest";
import { EMICalculatorService } from "../application/services/EMICalculatorService";
import { CALCULATION_METHOD } from "../domain/constants/loan.constants";
import { LOAN_PRESETS, TENURE_UNIT } from "../presentation/constants/form.constants";
import { formFromPreset, toCalculationRequest } from "../presentation/state/calculatorForm";
import {
  CALCULATOR_ACTION,
  calculatorReducer,
  INITIAL_CALCULATOR_STATE,
  type CalculatorState,
} from "../presentation/state/calculatorReducer";

const service = new EMICalculatorService();

function filledState(): CalculatorState {
  const preset = LOAN_PRESETS[0];
  if (!preset) throw new Error("expected at least one preset");
  return calculatorReducer(INITIAL_CALCULATOR_STATE, { type: CALCULATOR_ACTION.FORM_REPLACED, form: formFromPreset(preset) });
}

describe("calculatorReducer", () => {
  it("updates a field and marks its domain field as touched", () => {
    const state = calculatorReducer(INITIAL_CALCULATOR_STATE, {
      type: CALCULATOR_ACTION.FIELD_CHANGED,
      field: "tenure",
      value: "10",
    });
    expect(state.form.tenure).toBe("10");
    expect(state.touched).toEqual({ tenureMonths: true });
  });

  it("changes the method without touching any field", () => {
    const state = calculatorReducer(INITIAL_CALCULATOR_STATE, {
      type: CALCULATOR_ACTION.METHOD_CHANGED,
      method: CALCULATION_METHOD.FLAT,
    });
    expect(state.form.method).toBe(CALCULATION_METHOD.FLAT);
    expect(state.touched).toEqual({});
  });

  it("converts the tenure value when the unit changes", () => {
    const withYears = calculatorReducer(INITIAL_CALCULATOR_STATE, {
      type: CALCULATOR_ACTION.FIELD_CHANGED,
      field: "tenure",
      value: "3",
    });
    const state = calculatorReducer(withYears, { type: CALCULATOR_ACTION.TENURE_UNIT_CHANGED, unit: TENURE_UNIT.MONTHS });
    expect(state.form).toMatchObject({ tenure: "36", tenureUnit: TENURE_UNIT.MONTHS });
  });

  it("replacing the form (preset / reuse) clears touched state", () => {
    const touched = calculatorReducer(INITIAL_CALCULATOR_STATE, {
      type: CALCULATOR_ACTION.FIELD_CHANGED,
      field: "principal",
      value: "1",
    });
    const state = calculatorReducer(touched, { type: CALCULATOR_ACTION.FORM_REPLACED, form: filledState().form });
    expect(state.touched).toEqual({});
  });

  it("a rejected submit touches every field and bumps the shake counter", () => {
    const once = calculatorReducer(INITIAL_CALCULATOR_STATE, { type: CALCULATOR_ACTION.SUBMIT_REJECTED });
    const twice = calculatorReducer(once, { type: CALCULATOR_ACTION.SUBMIT_REJECTED });
    expect(once.touched).toEqual({ principal: true, annualInterestRate: true, tenureMonths: true });
    expect(twice.invalidSubmitCount).toBe(2);
  });

  it("stores each calculation with an incrementing id", () => {
    const filled = filledState();
    const request = toCalculationRequest(filled.form);
    const result = service.calculate(request);

    const first = calculatorReducer(filled, { type: CALCULATOR_ACTION.CALCULATED, request, result });
    const second = calculatorReducer(first, { type: CALCULATOR_ACTION.CALCULATED, request, result });

    expect(first.calculation).toMatchObject({ id: 1, request, result });
    expect(second.calculation?.id).toBe(2);
  });

  it("reset returns to the initial state", () => {
    expect(calculatorReducer(filledState(), { type: CALCULATOR_ACTION.RESET })).toBe(INITIAL_CALCULATOR_STATE);
  });

  it("never mutates the previous state", () => {
    const before = filledState();
    const snapshot = structuredClone(before);
    calculatorReducer(before, { type: CALCULATOR_ACTION.FIELD_CHANGED, field: "principal", value: "42" });
    expect(before).toEqual(snapshot);
  });
});
