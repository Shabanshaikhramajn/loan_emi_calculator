import { createContext } from "react";
import type { HistoryRecord, NewHistoryEntry } from "../../domain/HistoryRecord";

export interface HistoryContextValue {
  /** Newest first. */
  records: HistoryRecord[];
  record: (entry: NewHistoryEntry) => HistoryRecord;
  remove: (id: string) => void;
  restore: (record: HistoryRecord) => void;
  clear: () => void;
}

export const HistoryContext = createContext<HistoryContextValue | null>(null);
