import { createContext } from "react";
import type { EMICalculatorService } from "../../application/services/EMICalculatorService";
import type { HistoryService } from "../../application/services/HistoryService";

export interface Services {
  calculatorService: EMICalculatorService;
  historyService: HistoryService;
}

/**
 * The DI container's context object lives on its own (no component
 * export in this file) so React Fast Refresh can still hot-reload the
 * provider and hook that consume it.
 */
export const ServiceContext = createContext<Services | null>(null);
