import type { LoanInput } from "../../domain/services/LoanValidator";
import { CALCULATION_METHODS } from "../../domain/constants";
import type { CalculationMethod } from "../../domain/constants";
import type { FormEvent } from "react";
import type { EMIFormState, TenureUnit } from "../hooks/useEMICalculator";
import { NumberField } from "./NumberField";

interface EMIFormProps {
  form: EMIFormState;
  errors: Partial<Record<keyof LoanInput, string>>;
  touched: Partial<Record<keyof LoanInput, boolean>>;
  isComplete: boolean;
  onFieldChange: <K extends keyof EMIFormState>(key: K, value: EMIFormState[K]) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function EMIForm({ form, errors, touched, isComplete, onFieldChange, onSubmit, onReset }: EMIFormProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="card emi-form" onSubmit={handleSubmit} noValidate>
      <h2 className="card__title">Loan details</h2>

      <NumberField
        id="principal"
        label="Loan amount"
        value={form.principal}
        onChange={(value) => onFieldChange("principal", value)}
        error={errors.principal}
        showError={Boolean(touched.principal)}
        suffix="Rs."
        placeholder="e.g. 2500000"
        hint="Minimum Rs. 1,000"
      />

      <NumberField
        id="annualInterestRate"
        label="Annual interest rate"
        value={form.annualInterestRate}
        onChange={(value) => onFieldChange("annualInterestRate", value)}
        error={errors.annualInterestRate}
        showError={Boolean(touched.annualInterestRate)}
        suffix="%"
        placeholder="e.g. 8.5"
        hint="Between 0.1% and 50%"
      />

      <div className="field field--tenure">
        <label htmlFor="tenureMonths">Tenure</label>
        <div className="field__control field__control--split">
          <input
            id="tenureMonths"
            name="tenureMonths"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={form.tenureMonths}
            placeholder={form.tenureUnit === "years" ? "e.g. 20" : "e.g. 240"}
            onChange={(event) => onFieldChange("tenureMonths", event.target.value)}
            aria-invalid={Boolean(touched.tenureMonths && errors.tenureMonths)}
          />
          <div className="segmented segmented--compact" role="group" aria-label="Tenure unit">
            {(["years", "months"] as TenureUnit[]).map((unit) => (
              <button
                key={unit}
                type="button"
                className={`segmented__option${form.tenureUnit === unit ? " segmented__option--active" : ""}`}
                onClick={() => onFieldChange("tenureUnit", unit)}
                aria-pressed={form.tenureUnit === unit}
              >
                {unit === "years" ? "Years" : "Months"}
              </button>
            ))}
          </div>
        </div>
        {touched.tenureMonths && errors.tenureMonths ? (
          <p id="tenureMonths-error" className="field__error" role="alert">
            {errors.tenureMonths}
          </p>
        ) : (
          <p className="field__hint">Up to 40 years (480 months)</p>
        )}
      </div>

      <div className="field">
        <span className="field__label-static">Calculation method</span>
        <div className="segmented" role="group" aria-label="Calculation method">
          {CALCULATION_METHODS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`segmented__option${form.method === option.value ? " segmented__option--active" : ""}`}
              onClick={() => onFieldChange("method", option.value as CalculationMethod)}
              aria-pressed={form.method === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="emi-form__actions">
        <button type="submit" className="btn btn--primary" disabled={!isComplete}>
          Calculate EMI
        </button>
        <button type="button" className="btn btn--ghost" onClick={onReset}>
          Reset
        </button>
      </div>
    </form>
  );
}
