import type { HistoryRecord } from "./HistoryRecord";

/**
 * Repository pattern: the application layer reaches history storage only
 * through this interface (Dependency Inversion). Swapping the browser store
 * for IndexedDB or a REST API means writing one new class.
 */
export interface IHistoryRepository {
  getAll(): HistoryRecord[];
  /** Inserts a record, or replaces an existing one with the same id. */
  save(record: HistoryRecord): void;
  remove(id: string): void;
  clear(): void;
}
