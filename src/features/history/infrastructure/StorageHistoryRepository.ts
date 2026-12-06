import { APP_CONFIG } from "@/core/config/app.config";
import { STORAGE_KEYS } from "@/core/config/storage.config";
import type { IKeyValueStorage } from "@/core/storage/IKeyValueStorage";
import { isHistoryRecord, type HistoryRecord } from "../domain/HistoryRecord";
import type { IHistoryRepository } from "../domain/IHistoryRepository";

/**
 * Persists history as JSON in any key/value store (localStorage in the
 * browser, MemoryStorage in tests).
 *
 *  - newest records first, capped at `maxEntries`;
 *  - saving an id that already exists replaces it (no duplicates on "Undo");
 *  - unreadable or malformed data is ignored instead of crashing the app.
 */
export class StorageHistoryRepository implements IHistoryRepository {
  private readonly storage: IKeyValueStorage;
  private readonly maxEntries: number;
  private readonly storageKey: string;

  constructor(
    storage: IKeyValueStorage,
    maxEntries: number = APP_CONFIG.MAX_HISTORY_ENTRIES,
    storageKey: string = STORAGE_KEYS.HISTORY,
  ) {
    this.storage = storage;
    this.maxEntries = maxEntries;
    this.storageKey = storageKey;
  }

  getAll(): HistoryRecord[] {
    const raw = this.storage.get(this.storageKey);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isHistoryRecord) : [];
    } catch {
      return [];
    }
  }

  save(record: HistoryRecord): void {
    const others = this.getAll().filter((existing) => existing.id !== record.id);
    this.persist([record, ...others].slice(0, this.maxEntries));
  }

  remove(id: string): void {
    this.persist(this.getAll().filter((record) => record.id !== id));
  }

  clear(): void {
    this.storage.remove(this.storageKey);
  }

  private persist(records: HistoryRecord[]): void {
    this.storage.set(this.storageKey, JSON.stringify(records));
  }
}
