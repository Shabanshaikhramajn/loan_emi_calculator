import type { IHistoryRepository } from "../../domain/interfaces/IHistoryRepository";
import type { HistoryRecord } from "../../domain/entities/HistoryRecord";

/**
 * Thin, single-responsibility service around history storage. It
 * depends only on the IHistoryRepository abstraction (Dependency
 * Inversion), so the concrete storage mechanism is swappable without
 * touching this class or anything that uses it.
 */
export class HistoryService {
  private readonly repository: IHistoryRepository;

  constructor(repository: IHistoryRepository) {
    this.repository = repository;
  }

  list(): HistoryRecord[] {
    return [...this.repository.getAll()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  record(entry: Omit<HistoryRecord, "id" | "createdAt">): HistoryRecord {
    const record: HistoryRecord = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.repository.save(record);
    return record;
  }

  remove(id: string): void {
    this.repository.remove(id);
  }

  clear(): void {
    this.repository.clear();
  }
}
