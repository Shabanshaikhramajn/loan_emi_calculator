import type { IHistoryRepository } from "../../domain/interfaces/IHistoryRepository";
import type { HistoryRecord } from "../../domain/entities/HistoryRecord";
import { STORAGE_KEYS, MAX_HISTORY_ENTRIES } from "../config/constants";

/**
 * Concrete adapter: persists history to the browser's localStorage.
 * Implements IHistoryRepository so it can be swapped for an IndexedDB
 * or remote-API backed implementation without any other layer
 * noticing the difference.
 */
export class LocalStorageHistoryRepository implements IHistoryRepository {
  getAll(): HistoryRecord[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as HistoryRecord[]) : [];
    } catch {
      return [];
    }
  }

  save(record: HistoryRecord): void {
    const next = [record, ...this.getAll()].slice(0, MAX_HISTORY_ENTRIES);
    this.persist(next);
  }

  remove(id: string): void {
    const next = this.getAll().filter((entry) => entry.id !== id);
    this.persist(next);
  }

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch {
      /* storage unavailable - nothing to clean up */
    }
  }

  private persist(records: HistoryRecord[]): void {
    try {
      window.localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(records));
    } catch {
      /* storage full or unavailable - fail silently, UI still works in-memory */
    }
  }
}
