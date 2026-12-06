import type { CalculationRequest } from "../../application/services/EMICalculatorService";
import type { CalculationMethod } from "../../domain/constants/loan.constants";
import type { EMIResult } from "../../domain/entities/EMIResult";
import type { LoanField } from "../../domain/validation/validation.types";
import type { TenureUnit } from "../constants/form.constants";
import {
  convertTenure,
  FORM_FIELD_TO_LOAN_FIELD,
  INITIAL_FORM_STATE,
  type CalculatorFormState,
  type FormField,
} from "./calculatorForm";

/** A completed calculation, kept together with the exact request that produced it. */
export interface CalculationSnapshot {
  /** Increments on every calculation; used as a React key to replay result animations. */
  id: number;
  request: CalculationRequest;
  result: EMIResult;
}

export interface CalculatorState {
  form: CalculatorFormState;
  /** Fields the user has interacted with — errors are only shown for these. */
  touched: Partial<Record<LoanField, boolean>>;
  calculation: CalculationSnapshot | null;
  /** Increments on every rejected submit; drives the "shake" animation on invalid fields. */
  invalidSubmitCount: number;
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  form: INITIAL_FORM_STATE,
  touched: {},
  calculation: null,
  invalidSubmitCount: 0,
};

export const CALCULATOR_ACTION = {
  FIELD_CHANGED: "fieldChanged",
  METHOD_CHANGED: "methodChanged",
  TENURE_UNIT_CHANGED: "tenureUnitChanged",
  FORM_REPLACED: "formReplaced",
  SUBMIT_REJECTED: "submitRejected",
  CALCULATED: "calculated",
  RESET: "reset",
} as const;

export type CalculatorAction =
  | { type: typeof CALCULATOR_ACTION.FIELD_CHANGED; field: FormField; value: string }
  | { type: typeof CALCULATOR_ACTION.METHOD_CHANGED; method: CalculationMethod }
  | { type: typeof CALCULATOR_ACTION.TENURE_UNIT_CHANGED; unit: TenureUnit }
  | { type: typeof CALCULATOR_ACTION.FORM_REPLACED; form: CalculatorFormState }
  | { type: typeof CALCULATOR_ACTION.SUBMIT_REJECTED }
  | { type: typeof CALCULATOR_ACTION.CALCULATED; request: CalculationRequest; result: EMIResult }
  | { type: typeof CALCULATOR_ACTION.RESET };

const ALL_FIELDS_TOUCHED: Readonly<Record<LoanField, boolean>> = {
  principal: true,
  annualInterestRate: true,
  tenureMonths: true,
};

/**
 * Pure state transitions for the calculator. No React, no side effects —
 * every behaviour here is covered by plain unit tests.
 */
export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case CALCULATOR_ACTION.FIELD_CHANGED:
      return {
        ...state,
        form: { ...state.form, [action.field]: action.value },
        touched: { ...state.touched, [FORM_FIELD_TO_LOAN_FIELD[action.field]]: true },
      };

    case CALCULATOR_ACTION.METHOD_CHANGED:
      return { ...state, form: { ...state.form, method: action.method } };

    case CALCULATOR_ACTION.TENURE_UNIT_CHANGED:
      return {
        ...state,
        form: {
          ...state.form,
          tenure: convertTenure(state.form.tenure, state.form.tenureUnit, action.unit),
          tenureUnit: action.unit,
        },
      };

    case CALCULATOR_ACTION.FORM_REPLACED:
      return { ...state, form: action.form, touched: {} };

    case CALCULATOR_ACTION.SUBMIT_REJECTED:
      return { ...state, touched: ALL_FIELDS_TOUCHED, invalidSubmitCount: state.invalidSubmitCount + 1 };

    case CALCULATOR_ACTION.CALCULATED:
      return {
        ...state,
        calculation: {
          id: (state.calculation?.id ?? 0) + 1,
          request: action.request,
          result: action.result,
        },
      };

    case CALCULATOR_ACTION.RESET:
      return INITIAL_CALCULATOR_STATE;

    default:
      return state;
  }
}
