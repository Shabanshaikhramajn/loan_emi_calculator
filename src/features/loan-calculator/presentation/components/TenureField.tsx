import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import { MONTHS_PER_YEAR } from "@/core/utils/time";
import { NumberField } from "@/shared/components/NumberField";
import { RangeSlider } from "@/shared/components/RangeSlider";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import { LOAN_LIMITS } from "../../domain/constants/loan.constants";
import { SLIDER_RANGE, TENURE_UNIT, type TenureUnit } from "../constants/form.constants";
import { tenureToMonths } from "../state/calculatorForm";
import { useCalculator } from "../state/useCalculator";

interface TenureFieldProps {
  error?: string;
  shakeKey: string;
}

/** Tenure input with a years/months switch (which converts the value) and a matching slider. */
export function TenureField({ error, shakeKey }: TenureFieldProps) {
  const { t } = useTranslation();
  const formatters = useFormatters();
  const { form, setField, setTenureUnit } = useCalculator();

  const isYears = form.tenureUnit === TENURE_UNIT.YEARS;
  const sliderRange = isYears ? SLIDER_RANGE.TENURE_YEARS : SLIDER_RANGE.TENURE_MONTHS;
  const months = tenureToMonths(form.tenure, form.tenureUnit);
  const unitOptions = [
    { value: TENURE_UNIT.YEARS, label: t("form.tenure.years") },
    { value: TENURE_UNIT.MONTHS, label: t("form.tenure.months") },
  ] satisfies { value: TenureUnit; label: string }[];

  return (
    <NumberField
      id="tenure"
      label={t("form.tenure.label")}
      value={form.tenure}
      onChange={(value) => setField("tenure", value)}
      error={error}
      shakeKey={shakeKey}
      placeholder={isYears ? t("form.tenure.placeholderYears") : t("form.tenure.placeholderMonths")}
      hint={t("form.tenure.hint", {
        years: LOAN_LIMITS.MAX_TENURE_MONTHS / MONTHS_PER_YEAR,
        months: LOAN_LIMITS.MAX_TENURE_MONTHS,
      })}
      addon={
        <SegmentedControl
          size="sm"
          options={unitOptions}
          value={form.tenureUnit}
          onChange={setTenureUnit}
          ariaLabel={t("form.tenure.unitLabel")}
        />
      }
    >
      <RangeSlider
        value={Number(form.tenure)}
        {...sliderRange}
        onChange={(value) => setField("tenure", value)}
        ariaLabel={t("form.tenure.slider")}
        ariaValueText={Number.isFinite(months) && months > 0 ? formatters.tenure(months) : undefined}
      />
    </NumberField>
  );
}
