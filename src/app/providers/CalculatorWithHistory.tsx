import { useCallback } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { toHistoryEntry, useHistory } from "@/features/history";
import { CalculatorProvider, type CalculationRequest, type EMICalculatorService, type EMIResult } from "@/features/loan-calculator";
import { useToast } from "@/shared/components/toast/useToast";

interface CalculatorWithHistoryProps {
  service: EMICalculatorService;
  children: ReactNode;
}

/**
 * Connects the two features without either knowing about the other:
 * the calculator announces "a calculation happened", and this bridge records
 * it in history and confirms with a notification (Mediator pattern).
 */
export function CalculatorWithHistory({ service, children }: CalculatorWithHistoryProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const { record } = useHistory();

  const handleCalculated = useCallback(
    (request: CalculationRequest, result: EMIResult) => {
      record(toHistoryEntry(request, result));
      toast.show({ message: t("toast.saved") });
    },
    [record, t, toast],
  );

  return (
    <CalculatorProvider service={service} onCalculated={handleCalculated}>
      {children}
    </CalculatorProvider>
  );
}
