import type { TranslationKey } from "@/core/i18n/i18n.types";
import type { RouteDefinition } from "@/core/router/Router";
import { ROUTES } from "@/core/router/routes";
import { CalculatorPage } from "@/pages/CalculatorPage";
import { HistoryPage } from "@/pages/HistoryPage";

/** Route table: which page renders at which path. */
export const APP_ROUTES: readonly RouteDefinition[] = [
  { path: ROUTES.CALCULATOR, component: CalculatorPage },
  { path: ROUTES.HISTORY, component: HistoryPage },
];

export interface NavItem {
  path: string;
  labelKey: TranslationKey;
  icon: string;
}

/** Items in the main navigation bar, in display order. */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: ROUTES.CALCULATOR, labelKey: "nav.calculator", icon: "🧮" },
  { path: ROUTES.HISTORY, labelKey: "nav.history", icon: "🕘" },
];
