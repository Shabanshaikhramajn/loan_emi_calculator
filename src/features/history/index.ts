/**
 * Public API of the history feature. Import from here, not from internal paths.
 */
import "./presentation/styles/history.css";

// Domain
export { toCalculationRequest, toHistoryEntry } from "./domain/HistoryRecord";
export type { HistoryRecord, NewHistoryEntry } from "./domain/HistoryRecord";
export type { IHistoryRepository } from "./domain/IHistoryRepository";

// Application & infrastructure
export { HistoryService } from "./application/HistoryService";
export { StorageHistoryRepository } from "./infrastructure/StorageHistoryRepository";

// Presentation
export { HistoryProvider } from "./presentation/state/HistoryProvider";
export { useHistory } from "./presentation/state/useHistory";
export { HistoryList } from "./presentation/components/HistoryList";
export { HistoryToolbar } from "./presentation/components/HistoryToolbar";
export { filterHistory, HISTORY_FILTER_ALL } from "./presentation/utils/filterHistory";
export type { HistoryFilter } from "./presentation/utils/filterHistory";
