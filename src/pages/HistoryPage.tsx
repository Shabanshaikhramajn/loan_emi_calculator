import { useMemo, useState } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { filterHistory, HISTORY_FILTER_ALL, HistoryList, HistoryToolbar, useHistory, type HistoryFilter } from "@/features/history";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { useHistoryActions } from "./hooks/useHistoryActions";

const INITIAL_FILTER: HistoryFilter = { query: "", method: HISTORY_FILTER_ALL };

/** Full history: search, filter by method, reuse, delete (with undo) and clear all (with confirmation). */
export function HistoryPage() {
  const { t } = useTranslation();
  const { records } = useHistory();
  const historyActions = useHistoryActions();
  const [filter, setFilter] = useState<HistoryFilter>(INITIAL_FILTER);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const visibleRecords = useMemo(() => filterHistory(records, filter), [records, filter]);
  const hasRecords = records.length > 0;

  const handleConfirmClear = (): void => {
    setIsConfirmOpen(false);
    historyActions.clearAll();
  };

  return (
    <Card
      title={t("history.title")}
      actions={
        <>
          <span className="badge">{t("history.count", { count: records.length })}</span>
          {hasRecords ? (
            <Button variant="ghost" size="sm" className="btn--text-danger" onClick={() => setIsConfirmOpen(true)}>
              {t("history.clearAll")}
            </Button>
          ) : null}
        </>
      }
    >
      {hasRecords ? <HistoryToolbar filter={filter} onChange={setFilter} /> : null}

      <HistoryList
        records={visibleRecords}
        emptyMessage={hasRecords ? t("history.emptyFiltered") : t("history.empty")}
        onReuse={historyActions.reuse}
        onDelete={historyActions.remove}
      />

      <ConfirmDialog
        open={isConfirmOpen}
        title={t("dialog.clearTitle")}
        message={t("dialog.clearMessage", { count: records.length })}
        confirmLabel={t("dialog.confirmClear")}
        cancelLabel={t("dialog.cancel")}
        onConfirm={handleConfirmClear}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </Card>
  );
}
