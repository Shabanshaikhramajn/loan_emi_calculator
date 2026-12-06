/**
 * Minimal key/value persistence contract.
 *
 * Repositories and preference providers depend on this abstraction instead of
 * `window.localStorage` directly (Dependency Inversion Principle). That keeps
 * them testable with an in-memory implementation, and lets the backing store
 * change later (sessionStorage, an IndexedDB adapter, a remote API) without
 * touching any consumer.
 */
export interface IKeyValueStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}
