import type { IKeyValueStorage } from "./IKeyValueStorage";

/**
 * Volatile, in-memory storage.
 *
 * Used by tests (fast, isolated, no global state) and as the fallback when a
 * browser blocks localStorage entirely.
 */
export class MemoryStorage implements IKeyValueStorage {
  private readonly entries = new Map<string, string>();

  get(key: string): string | null {
    return this.entries.get(key) ?? null;
  }

  set(key: string, value: string): void {
    this.entries.set(key, value);
  }

  remove(key: string): void {
    this.entries.delete(key);
  }
}
