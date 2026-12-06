import { CALCULATION_METHODS, type CalculationMethod, type CalculationRequest, type EMIResult } from "@/features/loan-calculator";

/** A saved calculation: the inputs, the headline results and when it was made. */
export interface HistoryRecord {
  id: string;
  /** ISO-8601 timestamp. */
  createdAt: string;
  principal: number;
  annualInterestRate: number;
  tenureMonths: number;
  calculationMethod: CalculationMethod;
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

/** A record before it has been given an id and timestamp. */
export type NewHistoryEntry = Omit<HistoryRecord, "id" | "createdAt">;

const NUMERIC_FIELDS = ["principal", "annualInterestRate", "tenureMonths", "emi", "totalInterest", "totalPayment"] as const;

/**
 * Runtime shape check. Stored data is untrusted — it may be from an older
 * build, edited by hand, or corrupted — so the repository filters with this.
 */
export function isHistoryRecord(value: unknown): value is HistoryRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.createdAt === "string" &&
    NUMERIC_FIELDS.every((field) => typeof record[field] === "number" && Number.isFinite(record[field])) &&
    CALCULATION_METHODS.includes(record.calculationMethod as CalculationMethod)
  );
}

/** Builds the entry to save from a finished calculation. */
export function toHistoryEntry(request: CalculationRequest, result: EMIResult): NewHistoryEntry {
  return {
    principal: request.principal,
    annualInterestRate: request.annualInterestRate,
    tenureMonths: request.tenureMonths,
    calculationMethod: request.method,
    emi: result.emi,
    totalInterest: result.totalInterest,
    totalPayment: result.totalPayment,
  };
}

/** The request needed to re-run a saved calculation ("Reuse"). */
export function toCalculationRequest(record: HistoryRecord): CalculationRequest {
  return {
    principal: record.principal,
    annualInterestRate: record.annualInterestRate,
    tenureMonths: record.tenureMonths,
    method: record.calculationMethod,
  };
}
