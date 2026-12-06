import { useRef } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { EMIForm, ResultsPanel, useCalculator, type LoanPreset } from "@/features/loan-calculator";
import { useToast } from "@/shared/components/toast/useToast";
import { MEDIA_QUERY } from "@/shared/constants/ui.constants";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

/** Home screen: the form beside its results. Past calculations live on the History page. */
export function CalculatorPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const { calculate } = useCalculator();
  const resultsRef = useRef<HTMLElement>(null);
  const isStackedLayout = useMediaQuery(MEDIA_QUERY.STACKED_LAYOUT);

  const handleSubmit = (): void => {
    const result = calculate();
    // On narrow screens the results sit below the form — bring them into view.
    if (result && isStackedLayout) {
      resultsRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    }
  };

  const handlePresetApplied = (preset: LoanPreset): void => {
    toast.show({ message: t("toast.presetApplied", { preset: t(preset.labelKey) }), tone: "info" });
  };

  return (
    <div className="page-grid">
      <EMIForm onSubmit={handleSubmit} onPresetApplied={handlePresetApplied} />
      <ResultsPanel ref={resultsRef} />
    </div>
  );
}
