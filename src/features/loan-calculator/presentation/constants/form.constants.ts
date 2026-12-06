import type { TranslationKey } from "@/core/i18n/i18n.types";
import { CALCULATION_METHOD, type CalculationMethod } from "../../domain/constants/loan.constants";

/** Units the tenure can be typed in. The domain always works in months. */
export const TENURE_UNIT = {
  YEARS: "years",
  MONTHS: "months",
} as const;

export type TenureUnit = (typeof TENURE_UNIT)[keyof typeof TENURE_UNIT];

interface SliderRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

/**
 * Comfortable everyday ranges for the sliders. These are deliberately
 * narrower than LOAN_LIMITS — typing still accepts anything the domain
 * allows; the slider just covers the common cases with useful precision.
 */
export const SLIDER_RANGE = {
  PRINCIPAL: { min: 10_000, max: 20_000_000, step: 10_000 },
  RATE: { min: 1, max: 30, step: 0.1 },
  TENURE_YEARS: { min: 1, max: 40, step: 1 },
  TENURE_MONTHS: { min: 1, max: 480, step: 1 },
} as const satisfies Record<string, SliderRange>;

/** Translation keys for each method's name and its one-line explanation. */
export const METHOD_LABEL_KEY: Readonly<Record<CalculationMethod, TranslationKey>> = {
  [CALCULATION_METHOD.REDUCING]: "form.method.reducing",
  [CALCULATION_METHOD.FLAT]: "form.method.flat",
};

export const METHOD_HINT_KEY: Readonly<Record<CalculationMethod, TranslationKey>> = {
  [CALCULATION_METHOD.REDUCING]: "form.method.reducingHint",
  [CALCULATION_METHOD.FLAT]: "form.method.flatHint",
};

export interface LoanPreset {
  id: string;
  labelKey: TranslationKey;
  icon: string;
  principal: number;
  annualInterestRate: number;
  tenureYears: number;
  method: CalculationMethod;
}

/** One-click starting points with typical Indian market values. */
export const LOAN_PRESETS: readonly LoanPreset[] = [
  { id: "home", labelKey: "presets.home", icon: "🏠", principal: 5_000_000, annualInterestRate: 8.5, tenureYears: 20, method: CALCULATION_METHOD.REDUCING },
  { id: "car", labelKey: "presets.car", icon: "🚗", principal: 800_000, annualInterestRate: 9.5, tenureYears: 5, method: CALCULATION_METHOD.REDUCING },
  { id: "personal", labelKey: "presets.personal", icon: "💼", principal: 300_000, annualInterestRate: 12, tenureYears: 3, method: CALCULATION_METHOD.REDUCING },
  { id: "education", labelKey: "presets.education", icon: "🎓", principal: 1_500_000, annualInterestRate: 10, tenureYears: 7, method: CALCULATION_METHOD.REDUCING },
];
