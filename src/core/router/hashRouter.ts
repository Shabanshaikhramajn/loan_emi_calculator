/**
 * A tiny hash-based router store.
 *
 * Why hand-rolled hash routing instead of a router library?
 *  - zero dependencies for a three-page app;
 *  - works on any static host (GitHub Pages, CodeSandbox, S3) with no
 *    server-side rewrite rules, because the path lives after the `#`.
 *
 * The store follows the external-store contract React's
 * `useSyncExternalStore` expects: `subscribe` + `getSnapshot`
 * (Observer pattern — components subscribe to location changes).
 */
type Listener = () => void;

const HASH_PREFIX = "#";
const ROOT_PATH = "/";
const HASH_CHANGE_EVENT = "hashchange";

const listeners = new Set<Listener>();

/**
 * Normalises any hash into a clean path:
 * "" → "/", "#history" → "/history", "#/history/?tab=1" → "/history".
 */
export function normalizePath(hash: string): string {
  const withoutHash = hash.startsWith(HASH_PREFIX) ? hash.slice(HASH_PREFIX.length) : hash;
  const [path = ""] = withoutHash.split("?");
  if (path === "" || path === ROOT_PATH) return ROOT_PATH;

  const withLeadingSlash = path.startsWith(ROOT_PATH) ? path : `${ROOT_PATH}${path}`;
  return withLeadingSlash.endsWith(ROOT_PATH) ? withLeadingSlash.slice(0, -1) : withLeadingSlash;
}

/** Snapshot function for useSyncExternalStore: the current normalised path. */
export function getCurrentPath(): string {
  return typeof window === "undefined" ? ROOT_PATH : normalizePath(window.location.hash);
}

/** Subscribes to path changes, whether they come from `navigate()` or from the browser (back/forward). */
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  window.addEventListener(HASH_CHANGE_EVENT, listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener(HASH_CHANGE_EVENT, listener);
  };
}

/**
 * Navigates to `path`. Subscribers are notified synchronously so the UI
 * updates immediately instead of waiting for the async `hashchange` event.
 */
export function navigate(path: string): void {
  const target = normalizePath(path);
  if (target === getCurrentPath()) return;
  window.location.hash = target;
  listeners.forEach((listener) => listener());
}
