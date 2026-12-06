import type { ComponentType } from "react";
import { useCurrentPath } from "./useRouter";

export interface RouteDefinition {
  path: string;
  component: ComponentType;
}

interface RouterProps {
  routes: readonly RouteDefinition[];
  /** Rendered when no route matches (the 404 page). */
  fallback: ComponentType;
}

/**
 * Renders the page whose path matches the current location.
 *
 * The wrapper is keyed by path, so each navigation remounts it and replays
 * the page-enter animation defined in CSS (`.page`).
 */
export function Router({ routes, fallback: Fallback }: RouterProps) {
  const path = useCurrentPath();
  const Page = routes.find((route) => route.path === path)?.component ?? Fallback;

  return (
    <div key={path} className="page">
      <Page />
    </div>
  );
}
