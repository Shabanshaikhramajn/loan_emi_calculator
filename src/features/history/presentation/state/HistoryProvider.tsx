import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { HistoryService } from "../../application/HistoryService";
import type { HistoryRecord, NewHistoryEntry } from "../../domain/HistoryRecord";
import { HistoryContext, type HistoryContextValue } from "./HistoryContext";

interface HistoryProviderProps {
  /** Injected by the composition root. */
  service: HistoryService;
  children: ReactNode;
}

/**
 * Mirrors persisted history into React state so every screen (the calculator's
 * History page) stays in sync after any change.
 * Storage reads are synchronous, so the initial list is read lazily — no effect needed.
 */
export function HistoryProvider({ service, children }: HistoryProviderProps) {
  const [records, setRecords] = useState<HistoryRecord[]>(() => service.list());

  const refresh = useCallback(() => setRecords(service.list()), [service]);

  const record = useCallback(
    (entry: NewHistoryEntry) => {
      const saved = service.record(entry);
      refresh();
      return saved;
    },
    [refresh, service],
  );

  const remove = useCallback(
    (id: string) => {
      service.remove(id);
      refresh();
    },
    [refresh, service],
  );

  const restore = useCallback(
    (saved: HistoryRecord) => {
      service.restore(saved);
      refresh();
    },
    [refresh, service],
  );

  const clear = useCallback(() => {
    service.clear();
    refresh();
  }, [refresh, service]);

  const value = useMemo<HistoryContextValue>(
    () => ({ records, record, remove, restore, clear }),
    [records, record, remove, restore, clear],
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}
