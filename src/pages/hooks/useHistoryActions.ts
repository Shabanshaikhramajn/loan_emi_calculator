import { useCallback } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ROUTES } from "@/core/router/routes";
import { useNavigate } from "@/core/router/useRouter";
import { toCalculationRequest, useHistory, type HistoryRecord } from "@/features/history";
import { useCalculator } from "@/features/loan-calculator";
import { useToast } from "@/shared/components/toast/useToast";

/**
 * Cross-feature user flows for history entries, shared by the Calculator and
 * History pages. Pages are where features meet — the history and calculator
 * features never import each other's UI state.
 */
export function useHistoryActions() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const history = useHistory();
  const { loadRequest } = useCalculator();

  /** Loads a saved calculation into the calculator and shows its results. */
  const reuse = useCallback(
    (record: HistoryRecord) => {
      loadRequest(toCalculationRequest(record));
      navigate(ROUTES.CALCULATOR);
      toast.show({ message: t("toast.loaded"), tone: "info" });
    },
    [loadRequest, navigate, t, toast],
  );

  /** Deletes an entry, offering a one-click "Undo" in the notification. */
  const remove = useCallback(
    (record: HistoryRecord) => {
      history.remove(record.id);
      toast.show({
        message: t("toast.deleted"),
        tone: "danger",
        action: {
          label: t("toast.undo"),
          onClick: () => {
            history.restore(record);
            toast.show({ message: t("toast.restored") });
          },
        },
      });
    },
    [history, t, toast],
  );

  const clearAll = useCallback(() => {
    history.clear();
    toast.show({ message: t("toast.cleared"), tone: "info" });
  }, [history, t, toast]);

  return { reuse, remove, clearAll };
}
