import { useSyncExternalStore } from "react";
import { getCurrentPath, navigate, subscribe } from "./hashRouter";

const SERVER_SNAPSHOT_PATH = "/";

/** The current route path; the calling component re-renders whenever it changes. */
export function useCurrentPath(): string {
  return useSyncExternalStore(subscribe, getCurrentPath, () => SERVER_SNAPSHOT_PATH);
}

/** Returns the navigation function, so components never import the router store directly. */
export function useNavigate(): (path: string) => void {
  return navigate;
}
