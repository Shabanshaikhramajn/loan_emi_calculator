import { useContext } from "react";
import { CalculatorContext, type CalculatorContextValue } from "./CalculatorContext";

export function useCalculator(): CalculatorContextValue {
  const context = useContext(CalculatorContext);
  if (!context) {
    throw new Error("useCalculator must be used within a CalculatorProvider");
  }
  return context;
}
