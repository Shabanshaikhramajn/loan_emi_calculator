import { describe, expect, it } from "vitest";
import { CALCULATION_METHOD } from "../domain/constants/loan.constants";
import { LOAN_PRESETS, TENURE_UNIT } from "../presentation/constants/form.constants";
import {
  convertTenure,
  formFromPreset,
  formFromRequest,
  INITIAL_FORM_STATE,
  isFormComplete,
  isSameRequest,
  tenureToMonths,
  toCalculationRequest,
  toLoanInput,
} from "../presentation/state/calculatorForm";
import { summarizeByYear } from "../presentation/utils/schedule";

describe("tenureToMonths", () => {
  it("converts years to months, rounding to the nearest month", () => {
    expect(tenureToMonths("20", TENURE_UNIT.YEARS)).toBe(240);
    expect(tenureToMonths("2.5", TENURE_UNIT.YEARS)).toBe(30);
  });

  it("passes months through untouched so the validator can flag fractions", () => {
    expect(tenureToMonths("36", TENURE_UNIT.MONTHS)).toBe(36);
    expect(tenureToMonths("6.5", TENURE_UNIT.MONTHS)).toBe(6.5);
  });

  it("treats an empty field as NaN, never as 0", () => {
    expect(tenureToMonths("", TENURE_UNIT.YEARS)).toBeNaN();
  });
});

describe("convertTenure", () => {
  it("converts the typed value when the unit is switched", () => {
    expect(convertTenure("20", TENURE_UNIT.YEARS, TENURE_UNIT.MONTHS)).toBe("240");
    expect(convertTenure("30", TENURE_UNIT.MONTHS, TENURE_UNIT.YEARS)).toBe("2.5");
  });

  it("leaves empty, unchanged-unit and non-numeric values alone", () => {
    expect(convertTenure("", TENURE_UNIT.YEARS, TENURE_UNIT.MONTHS)).toBe("");
    expect(convertTenure("12", TENURE_UNIT.MONTHS, TENURE_UNIT.MONTHS)).toBe("12");
    expect(convertTenure("abc", TENURE_UNIT.YEARS, TENURE_UNIT.MONTHS)).toBe("abc");
  });
});

describe("form ↔ request mapping", () => {
  const form = { ...INITIAL_FORM_STATE, principal: "500000", annualInterestRate: "8.5", tenure: "5" };

  it("maps form strings to domain numbers", () => {
    expect(toLoanInput(form)).toEqual({ principal: 500_000, annualInterestRate: 8.5, tenureMonths: 60 });
    expect(toCalculationRequest(form).method).toBe(CALCULATION_METHOD.REDUCING);
  });

  it("isFormComplete is false until every field has a value", () => {
    expect(isFormComplete(INITIAL_FORM_STATE)).toBe(false);
    expect(isFormComplete({ ...form, tenure: " " })).toBe(false);
    expect(isFormComplete(form)).toBe(true);
  });

  it("formFromRequest prefers years for whole-year tenures and months otherwise", () => {
    const yearly = formFromRequest({ principal: 1, annualInterestRate: 1, tenureMonths: 36, method: CALCULATION_METHOD.FLAT });
    expect(yearly).toMatchObject({ tenure: "3", tenureUnit: TENURE_UNIT.YEARS, method: CALCULATION_METHOD.FLAT });

    const monthly = formFromRequest({ principal: 1, annualInterestRate: 1, tenureMonths: 30, method: CALCULATION_METHOD.REDUCING });
    expect(monthly).toMatchObject({ tenure: "30", tenureUnit: TENURE_UNIT.MONTHS });
  });

  it("round-trips a request through the form unchanged", () => {
    const request = { principal: 2_500_000, annualInterestRate: 8.75, tenureMonths: 180, method: CALCULATION_METHOD.REDUCING };
    expect(isSameRequest(toCalculationRequest(formFromRequest(request)), request)).toBe(true);
  });

  it("builds a valid form from every preset", () => {
    for (const preset of LOAN_PRESETS) {
      const presetForm = formFromPreset(preset);
      expect(isFormComplete(presetForm)).toBe(true);
      expect(toLoanInput(presetForm).tenureMonths).toBe(preset.tenureYears * 12);
    }
  });

  it("isSameRequest compares every input, including the method", () => {
    const base = toCalculationRequest(form);
    expect(isSameRequest(base, { ...base })).toBe(true);
    expect(isSameRequest(base, { ...base, method: CALCULATION_METHOD.FLAT })).toBe(false);
    expect(isSameRequest(base, { ...base, principal: base.principal + 1 })).toBe(false);
  });
});

describe("summarizeByYear", () => {
  const entry = (month: number) => ({ month, principalComponent: 100, interestComponent: 10, remainingBalance: 3000 - month * 100 });

  it("groups 12 months per year and gives a partial final year its own row", () => {
    const schedule = Array.from({ length: 30 }, (_, index) => entry(index + 1));
    const years = summarizeByYear(schedule);

    expect(years).toHaveLength(3);
    expect(years[0]).toEqual({ year: 1, principalPaid: 1200, interestPaid: 120, closingBalance: 1800 });
    expect(years[2]).toEqual({ year: 3, principalPaid: 600, interestPaid: 60, closingBalance: 0 });
  });

  it("returns no rows for an empty schedule", () => {
    expect(summarizeByYear([])).toEqual([]);
  });
});
