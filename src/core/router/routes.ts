/**
 * Every navigable path in the app.
 * Components link to these constants — never to hard-coded strings — so a
 * route can be renamed in one place.
 */
export const ROUTES = {
  CALCULATOR: "/",
  HISTORY: "/history",
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
