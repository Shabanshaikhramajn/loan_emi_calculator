import type { HistoryRecord } from "../entities/HistoryRecord";

/**
 * Repository pattern: the application layer talks to history storage
 * only through this abstraction (Dependency Inversion Principle).
 * Swapping localStorage for IndexedDB or a remote API later means
 * writing one new class, not touching any consumer.
 */
export interface IHistoryRepository {
  getAll(): HistoryRecord[];
  save(record: HistoryRecord): void;
  remove(id: string): void;
  clear(): void;
}
