import { createDefaultStorage } from "@/core/storage/BrowserStorage";
import type { IKeyValueStorage } from "@/core/storage/IKeyValueStorage";
import { HistoryService, StorageHistoryRepository } from "@/features/history";
import { EMICalculatorService } from "@/features/loan-calculator";

/** Every long-lived service the app needs, built once. */
export interface AppContainer {
  storage: IKeyValueStorage;
  calculatorService: EMICalculatorService;
  historyService: HistoryService;
}

export interface ContainerOverrides {
  /** Tests pass a MemoryStorage here for isolated, deterministic runs. */
  storage?: IKeyValueStorage;
}

/**
 * Composition root: the ONLY place concrete implementations are chosen and
 * wired together (here: browser storage → storage-backed repository →
 * history service). Everything else receives its dependencies from above,
 * which is what makes every layer swappable and testable.
 */
export function createContainer(overrides: ContainerOverrides = {}): AppContainer {
  const storage = overrides.storage ?? createDefaultStorage();

  return {
    storage,
    calculatorService: new EMICalculatorService(),
    historyService: new HistoryService(new StorageHistoryRepository(storage)),
  };
}
