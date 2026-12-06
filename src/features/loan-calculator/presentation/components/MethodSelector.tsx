import { useTranslation } from "@/core/i18n/useTranslation";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import { CALCULATION_METHODS } from "../../domain/constants/loan.constants";
import { METHOD_HINT_KEY, METHOD_LABEL_KEY } from "../constants/form.constants";
import { useCalculator } from "../state/useCalculator";

/** Reducing-balance vs flat-rate switch, with a one-line explanation that fades in on change. */
export function MethodSelector() {
  const { t } = useTranslation();
  const { form, setMethod } = useCalculator();
  const options = CALCULATION_METHODS.map((method) => ({ value: method, label: t(METHOD_LABEL_KEY[method]) }));

  return (
    <div className="field">
      <span className="field__label">{t("form.method.label")}</span>
      <SegmentedControl options={options} value={form.method} onChange={setMethod} ariaLabel={t("form.method.label")} />
      <p key={form.method} className="field__message method-hint">
        {t(METHOD_HINT_KEY[form.method])}
      </p>
    </div>
  );
}
