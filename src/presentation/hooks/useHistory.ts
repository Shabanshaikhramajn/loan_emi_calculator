import { useCallback, useState } from "react";
import { useServices } from "./useServices";
import type { HistoryRecord } from "../../domain/entities/HistoryRecord";

/**
 * Keeps a React-state mirror of whatever HistoryService.list() returns.
 * Initial state is read lazily (local storage reads are synchronous, so
 * no effect is needed for the first load); refresh() re-syncs after any
 * mutation made elsewhere (e.g. a new calculation being recorded).
 */
export function useHistory() {
  const { historyService } = useServices();
  const [history, setHistory] = useState<HistoryRecord[]>(() => historyService.list());

  const refresh = useCallback(() => {
    setHistory(historyService.list());
  }, [historyService]);

  const remove = useCallback(
    (id: string) => {
      historyService.remove(id);
      refresh();
    },
    [historyService, refresh],
  );

  const clear = useCallback(() => {
    historyService.clear();
    refresh();
  }, [historyService, refresh]);

  return { history, remove, clear, refresh };
}
