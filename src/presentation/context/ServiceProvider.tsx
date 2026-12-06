import { useMemo } from "react";
import type { ReactNode } from "react";
import { ServiceContext } from "./serviceContext";
import type { Services } from "./serviceContext";
import { EMICalculatorService } from "../../application/services/EMICalculatorService";
import { HistoryService } from "../../application/services/HistoryService";
import { LocalStorageHistoryRepository } from "../../infrastructure/repositories/LocalStorageHistoryRepository";

/**
 * Composition root / dependency-injection container: this is the one
 * place that wires concrete infrastructure (LocalStorageHistoryRepository)
 * into the abstractions the application layer depends on. Everything
 * below only ever sees the services, never the concrete repository —
 * Dependency Inversion in practice, not just in theory.
 */
export function ServiceProvider({ children }: { children: ReactNode }) {
  const services = useMemo<Services>(
    () => ({
      calculatorService: new EMICalculatorService(),
      historyService: new HistoryService(new LocalStorageHistoryRepository()),
    }),
    [],
  );

  return <ServiceContext.Provider value={services}>{children}</ServiceContext.Provider>;
}
