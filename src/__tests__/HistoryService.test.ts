import { beforeEach, describe, expect, it } from "vitest";
import { HistoryService } from "../application/services/HistoryService";
import { LocalStorageHistoryRepository } from "../infrastructure/repositories/LocalStorageHistoryRepository";

describe("HistoryService", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("records a calculation and assigns an id and timestamp", () => {
    const service = new HistoryService(new LocalStorageHistoryRepository());

    const record = service.record({
      principal: 200000,
      annualInterestRate: 7.5,
      tenureMonths: 24,
      calculationMethod: "reducing",
      emi: 9000,
      totalInterest: 16000,
      totalPayment: 216000,
    });

    expect(record.id).toBeTruthy();
    expect(record.createdAt).toBeTruthy();
    expect(service.list()).toHaveLength(1);
  });

  it("lists most recently recorded entries first", async () => {
    const service = new HistoryService(new LocalStorageHistoryRepository());
    const base = {
      principal: 100000,
      annualInterestRate: 8,
      tenureMonths: 12,
      calculationMethod: "reducing" as const,
      emi: 8700,
      totalInterest: 4400,
      totalPayment: 104400,
    };

    const firstRecord = service.record(base);
    await new Promise((resolve) => setTimeout(resolve, 2));
    const secondRecord = service.record(base);

    const [newest] = service.list();
    expect(newest.id).toBe(secondRecord.id);
    expect(newest.id).not.toBe(firstRecord.id);
  });

  it("removes and clears entries", () => {
    const service = new HistoryService(new LocalStorageHistoryRepository());
    const base = {
      principal: 100000,
      annualInterestRate: 8,
      tenureMonths: 12,
      calculationMethod: "reducing" as const,
      emi: 8700,
      totalInterest: 4400,
      totalPayment: 104400,
    };

    const record = service.record(base);
    expect(service.list()).toHaveLength(1);

    service.remove(record.id);
    expect(service.list()).toHaveLength(0);

    service.record(base);
    service.record(base);
    service.clear();
    expect(service.list()).toHaveLength(0);
  });
});
