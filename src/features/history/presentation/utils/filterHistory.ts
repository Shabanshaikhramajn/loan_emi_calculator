import type { CalculationMethod } from "@/features/loan-calculator";
import type { HistoryRecord } from "../../domain/HistoryRecord";

export const HISTORY_FILTER_ALL = "all";

export type HistoryMethodFilter = CalculationMethod | typeof HISTORY_FILTER_ALL;

export interface HistoryFilter {
  query: string;
  method: HistoryMethodFilter;
}

/** Characters people type that aren't part of the number ("₹10,00,000", "8.5 %"). */
const IGNORED_QUERY_CHARACTERS = /[\s,₹%]/g;

/** Narrows records by method and by a free-text query matched against amount, rate and EMI. */
export function filterHistory(records: readonly HistoryRecord[], filter: HistoryFilter): HistoryRecord[] {
  const query = filter.query.replace(IGNORED_QUERY_CHARACTERS, "");

  return records.filter((record) => {
    const methodMatches = filter.method === HISTORY_FILTER_ALL || record.calculationMethod === filter.method;
    const searchable = [record.principal, record.annualInterestRate, record.emi].map(String);
    const queryMatches = query === "" || searchable.some((value) => value.includes(query));
    return methodMatches && queryMatches;
  });
}
