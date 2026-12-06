import { describe, expect, it } from "vitest";
import { STORAGE_KEYS } from "@/core/config/storage.config";
import { MemoryStorage } from "@/core/storage/MemoryStorage";
import { toHistoryEntry } from "@/features/history";
import { CALCULATION_METHOD } from "@/features/loan-calculator";
import { createContainer } from "../container";

describe("createContainer (composition root)", () => {
  it("wires calculator → history → storage end to end", () => {
    const storage = new MemoryStorage();
    const { calculatorService, historyService } = createContainer({ storage });

    const request = { principal: 600_000, annualInterestRate: 9, tenureMonths: 48, method: CALCULATION_METHOD.REDUCING };
    const result = calculatorService.calculate(request);
    historyService.record(toHistoryEntry(request, result));

    expect(historyService.list()).toHaveLength(1);
    expect(storage.get(STORAGE_KEYS.HISTORY)).toContain('"principal":600000');
  });

  it("gives every container its own isolated storage when overridden", () => {
    const a = createContainer({ storage: new MemoryStorage() });
    const b = createContainer({ storage: new MemoryStorage() });

    a.historyService.record({
      principal: 1000,
      annualInterestRate: 1,
      tenureMonths: 1,
      calculationMethod: CALCULATION_METHOD.FLAT,
      emi: 1,
      totalInterest: 0,
      totalPayment: 1000,
    });

    expect(a.historyService.list()).toHaveLength(1);
    expect(b.historyService.list()).toHaveLength(0);
  });
});
