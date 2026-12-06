import type { IKeyValueStorage } from "./IKeyValueStorage";
import { MemoryStorage } from "./MemoryStorage";

/**
 * Adapter over the Web Storage API (Adapter pattern).
 *
 * Web Storage can throw — private browsing, quota exceeded, storage disabled —
 * so every call is guarded. Failures degrade gracefully: reads return `null`,
 * writes are dropped, and the UI keeps working for the current session.
 */
export class BrowserStorage implements IKeyValueStorage {
  private readonly backend: Storage;

  constructor(backend: Storage) {
    this.backend = backend;
  }

  get(key: string): string | null {
    try {
      return this.backend.getItem(key);
    } catch {
      return null;
    }
  }

  set(key: string, value: string): void {
    try {
      this.backend.setItem(key, value);
    } catch {
      /* Quota exceeded or storage disabled: keep running without persistence. */
    }
  }

  remove(key: string): void {
    try {
      this.backend.removeItem(key);
    } catch {
      /* Storage unavailable: nothing to remove. */
    }
  }
}

/**
 * Picks the best available storage: localStorage when the browser allows it,
 * otherwise an in-memory fallback (simply touching `window.localStorage` can
 * throw when storage is blocked by browser settings).
 */
export function createDefaultStorage(): IKeyValueStorage {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return new BrowserStorage(window.localStorage);
    }
  } catch {
    /* Fall through to the in-memory store. */
  }
  return new MemoryStorage();
}
