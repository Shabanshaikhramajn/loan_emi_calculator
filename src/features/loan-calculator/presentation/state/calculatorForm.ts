import { round2 } from "@/core/utils/math";
import { MONTHS_PER_YEAR } from "@/core/utils/time";
import type { CalculationRequest } from "../../application/services/EMICalculatorService";
import { CALCULATION_METHOD, type CalculationMethod } from "../../domain/constants/loan.constants";
import type { LoanField, LoanInput } from "../../domain/validation/validation.types";
import { TENURE_UNIT, type LoanPreset, type TenureUnit } from "../constants/form.constants";

/**
 * What the user is editing. Values are strings because that is what inputs
 * produce — an empty field is "" rather than a misleading 0.
 * Pure helpers in this file convert between this and domain types.
 */
export interface CalculatorFormState {
  principal: string;
  annualInterestRate: string;
  /** Expressed in `tenureUnit`. */
  tenure: string;
  tenureUnit: TenureUnit;
  method: CalculationMethod;
}

/** Fields typed into number inputs. */
export type FormField = "principal" | "annualInterestRate" | "tenure";

export const INITIAL_FORM_STATE: CalculatorFormState = {
  principal: "",
  annualInterestRate: "",
  tenure: "",
  tenureUnit: TENURE_UNIT.YEARS,
  method: CALCULATION_METHOD.REDUCING,
};

/** Which domain field each form field feeds (tenure is typed in years or months but validated in months). */
export const FORM_FIELD_TO_LOAN_FIELD: Readonly<Record<FormField, LoanField>> = {
  principal: "principal",
  annualInterestRate: "annualInterestRate",
  tenure: "tenureMonths",
};

function toNumber(raw: string): number {
  return raw.trim() === "" ? Number.NaN : Number(raw);
}

/**
 * Tenure in months. Years are rounded to the nearest whole month
 * (2.5 years → 30 months); months are passed through untouched so the
 * validator can flag fractional input.
 */
export function tenureToMonths(tenure: string, unit: TenureUnit): number {
  const value = toNumber(tenure);
  return unit === TENURE_UNIT.YEARS ? Math.round(value * MONTHS_PER_YEAR) : value;
}

export function toLoanInput(form: CalculatorFormState): LoanInput {
  return {
    principal: toNumber(form.principal),
    annualInterestRate: toNumber(form.annualInterestRate),
    tenureMonths: tenureToMonths(form.tenure, form.tenureUnit),
  };
}

export function toCalculationRequest(form: CalculatorFormState): CalculationRequest {
  return { ...toLoanInput(form), method: form.method };
}

export function isFormComplete(form: CalculatorFormState): boolean {
  return [form.principal, form.annualInterestRate, form.tenure].every((value) => value.trim() !== "");
}

/**
 * Converts the typed tenure when the unit is switched, so "20 years" becomes
 * "240 months" rather than silently meaning 20 months.
 */
export function convertTenure(value: string, from: TenureUnit, to: TenureUnit): string {
  if (from === to || value.trim() === "") return value;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  const converted = to === TENURE_UNIT.MONTHS ? numeric * MONTHS_PER_YEAR : numeric / MONTHS_PER_YEAR;
  return String(round2(converted));
}

/** Rebuilds a form from a saved request, preferring years when the tenure is a whole number of them. */
export function formFromRequest(request: CalculationRequest): CalculatorFormState {
  const isWholeYears = request.tenureMonths % MONTHS_PER_YEAR === 0;
  return {
    principal: String(request.principal),
    annualInterestRate: String(request.annualInterestRate),
    tenure: String(isWholeYears ? request.tenureMonths / MONTHS_PER_YEAR : request.tenureMonths),
    tenureUnit: isWholeYears ? TENURE_UNIT.YEARS : TENURE_UNIT.MONTHS,
    method: request.method,
  };
}

export function formFromPreset(preset: LoanPreset): CalculatorFormState {
  return {
    principal: String(preset.principal),
    annualInterestRate: String(preset.annualInterestRate),
    tenure: String(preset.tenureYears),
    tenureUnit: TENURE_UNIT.YEARS,
    method: preset.method,
  };
}

/** True when two requests would produce the same calculation. */
export function isSameRequest(a: CalculationRequest, b: CalculationRequest): boolean {
  return (
    a.principal === b.principal &&
    a.annualInterestRate === b.annualInterestRate &&
    a.tenureMonths === b.tenureMonths &&
    a.method === b.method
  );
}
