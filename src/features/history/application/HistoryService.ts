import type { HistoryRecord, NewHistoryEntry } from "../domain/HistoryRecord";
import type { IHistoryRepository } from "../domain/IHistoryRepository";

export interface HistoryServiceOptions {
  /** Id generator — injectable so tests get predictable ids. */
  generateId?: () => string;
  /** Clock — injectable so tests get predictable timestamps. */
  now?: () => Date;
}

/**
 * Use cases for calculation history: list, record, remove, restore (undo)
 * and clear. Depends only on the IHistoryRepository abstraction, and takes
 * its non-deterministic collaborators (ids, time) as injectable options.
 */
export class HistoryService {
  private readonly repository: IHistoryRepository;
  private readonly generateId: () => string;
  private readonly now: () => Date;

  constructor(repository: IHistoryRepository, options: HistoryServiceOptions = {}) {
    this.repository = repository;
    this.generateId = options.generateId ?? (() => crypto.randomUUID());
    this.now = options.now ?? (() => new Date());
  }

  /** All records, newest first. */
  list(): HistoryRecord[] {
    return [...this.repository.getAll()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  record(entry: NewHistoryEntry): HistoryRecord {
    const record: HistoryRecord = { ...entry, id: this.generateId(), createdAt: this.now().toISOString() };
    this.repository.save(record);
    return record;
  }

  remove(id: string): void {
    this.repository.remove(id);
  }

  /** Puts a previously removed record back with its original id and timestamp (powers "Undo"). */
  restore(record: HistoryRecord): void {
    this.repository.save(record);
  }

  clear(): void {
    this.repository.clear();
  }
}
