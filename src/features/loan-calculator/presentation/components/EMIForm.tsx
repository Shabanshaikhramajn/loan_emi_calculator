import { useId } from "react";
import type { FormEvent } from "react";
import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import { Button } from "@/shared/components/Button";
import { NumberField } from "@/shared/components/NumberField";
import { RangeSlider } from "@/shared/components/RangeSlider";
import { staggerStyle } from "@/shared/utils/stagger";
import { LOAN_LIMITS } from "../../domain/constants/loan.constants";
import type { LoanField } from "../../domain/validation/validation.types";
import { SLIDER_RANGE, type LoanPreset } from "../constants/form.constants";
import { useValidationMessage } from "../hooks/useValidationMessage";
import { useCalculator } from "../state/useCalculator";
import { LoanPresets } from "./LoanPresets";
import { MethodSelector } from "./MethodSelector";
import { TenureField } from "./TenureField";

const CURRENCY_SYMBOL = "₹";
const PERCENT_SYMBOL = "%";

interface EMIFormProps {
  /** The page decides what happens after submit (calculate, scroll to results, …). */
  onSubmit: () => void;
  onPresetApplied?: (preset: LoanPreset) => void;
}

/**
 * The loan input form. Each numeric field pairs a typed input with a slider
 * bound to the same value, so users can type precisely or drag to explore.
 */
export function EMIForm({ onSubmit, onPresetApplied }: EMIFormProps) {
  const titleId = useId();
  const { t } = useTranslation();
  const formatters = useFormatters();
  const messageFor = useValidationMessage();
  const { form, errors, isComplete, invalidSubmitCount, setField, reset } = useCalculator();

  /** A new key per rejected submit makes invalid fields shake again. */
  const shakeKeyFor = (field: LoanField): string => (errors[field] ? `invalid-${invalidSubmitCount}` : "");

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit();
  };

  const principal = Number(form.principal);
  const rate = Number(form.annualInterestRate);

  return (
    <form className="card emi-form animate-in" style={staggerStyle(0)} onSubmit={handleSubmit} noValidate aria-labelledby={titleId}>
      <header className="card__header">
        <h2 id={titleId} className="card__title">
          {t("form.title")}
        </h2>
      </header>

      <LoanPresets onApplied={onPresetApplied} />

      <NumberField
        id="principal"
        label={t("form.amount.label")}
        value={form.principal}
        onChange={(value) => setField("principal", value)}
        error={messageFor("principal", errors.principal)}
        shakeKey={shakeKeyFor("principal")}
        placeholder={t("form.amount.placeholder")}
        hint={t("form.amount.hint", {
          min: formatters.currency(LOAN_LIMITS.MIN_PRINCIPAL),
          max: formatters.currency(LOAN_LIMITS.MAX_PRINCIPAL),
        })}
        prefix={CURRENCY_SYMBOL}
        grouped
      >
        <RangeSlider
          value={principal}
          {...SLIDER_RANGE.PRINCIPAL}
          onChange={(value) => setField("principal", value)}
          ariaLabel={t("form.amount.slider")}
          ariaValueText={principal > 0 ? formatters.currency(principal) : undefined}
        />
      </NumberField>

      <NumberField
        id="annualInterestRate"
        label={t("form.rate.label")}
        value={form.annualInterestRate}
        onChange={(value) => setField("annualInterestRate", value)}
        error={messageFor("annualInterestRate", errors.annualInterestRate)}
        shakeKey={shakeKeyFor("annualInterestRate")}
        placeholder={t("form.rate.placeholder")}
        hint={t("form.rate.hint", { min: LOAN_LIMITS.MIN_RATE, max: LOAN_LIMITS.MAX_RATE })}
        suffix={PERCENT_SYMBOL}
      >
        <RangeSlider
          value={rate}
          {...SLIDER_RANGE.RATE}
          onChange={(value) => setField("annualInterestRate", value)}
          ariaLabel={t("form.rate.slider")}
          ariaValueText={rate > 0 ? formatters.percent(rate) : undefined}
        />
      </NumberField>

      <TenureField error={messageFor("tenureMonths", errors.tenureMonths)} shakeKey={shakeKeyFor("tenureMonths")} />

      <MethodSelector />

      <div className="emi-form__actions">
        <Button type="submit" className="emi-form__submit" disabled={!isComplete}>
          {t("form.calculate")}
        </Button>
        <Button variant="ghost" onClick={reset}>
          {t("form.reset")}
        </Button>
      </div>
    </form>
  );
}
