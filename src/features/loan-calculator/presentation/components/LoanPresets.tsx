import { useTranslation } from "@/core/i18n/useTranslation";
import { cx } from "@/shared/utils/classNames";
import { staggerStyle } from "@/shared/utils/stagger";
import { LOAN_PRESETS, type LoanPreset } from "../constants/form.constants";
import { formFromPreset, isSameRequest, toCalculationRequest } from "../state/calculatorForm";
import { useCalculator } from "../state/useCalculator";

interface LoanPresetsProps {
  onApplied?: (preset: LoanPreset) => void;
}

/** One-click chips that fill the form with typical values; the matching chip stays highlighted. */
export function LoanPresets({ onApplied }: LoanPresetsProps) {
  const { t } = useTranslation();
  const { form, applyPreset } = useCalculator();
  const currentRequest = toCalculationRequest(form);

  const handleClick = (preset: LoanPreset): void => {
    applyPreset(preset);
    onApplied?.(preset);
  };

  return (
    <div className="presets">
      <span className="presets__label">{t("form.presetsLabel")}</span>
      <div className="presets__list">
        {LOAN_PRESETS.map((preset, index) => {
          const isActive = isSameRequest(toCalculationRequest(formFromPreset(preset)), currentRequest);
          return (
            <button
              key={preset.id}
              type="button"
              className={cx("chip", "animate-in", isActive && "chip--active")}
              style={staggerStyle(index + 1)}
              aria-pressed={isActive}
              onClick={() => handleClick(preset)}
            >
              <span className="chip__icon" aria-hidden="true">
                {preset.icon}
              </span>
              {t(preset.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
