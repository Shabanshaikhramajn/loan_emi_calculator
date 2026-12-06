import { useContext } from "react";
import { HistoryContext, type HistoryContextValue } from "./HistoryContext";

export function useHistory(): HistoryContextValue {
  const context = useContext(HistoryContext);
  if (!context) {
    throw new Error("useHistory must be used within a HistoryProvider");
  }
  return context;
}
