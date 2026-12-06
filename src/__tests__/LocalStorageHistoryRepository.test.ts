import { beforeEach, describe, expect, it } from "vitest";
import { LocalStorageHistoryRepository } from "../infrastructure/repositories/LocalStorageHistoryRepository";
import type { HistoryRecord } from "../domain/entities/HistoryRecord";

function makeRecord(overrides: Partial<HistoryRecord> = {}): HistoryRecord {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    createdAt: overrides.createdAt ?? new Date().toISOString(),
    principal: overrides.principal ?? 100000,
    annualInterestRate: overrides.annualInterestRate ?? 10,
    tenureMonths: overrides.tenureMonths ?? 12,
    calculationMethod: overrides.calculationMethod ?? "reducing",
    emi: overrides.emi ?? 8791.59,
    totalInterest: overrides.totalInterest ?? 5499.08,
    totalPayment: overrides.totalPayment ?? 105499.08,
  };
}

describe("LocalStorageHistoryRepository", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns an empty array when nothing has been saved", () => {
    const repo = new LocalStorageHistoryRepository();
    expect(repo.getAll()).toEqual([]);
  });

  it("saves and retrieves records, newest first", () => {
    const repo = new LocalStorageHistoryRepository();
    const first = makeRecord({ id: "a" });
    const second = makeRecord({ id: "b" });

    repo.save(first);
    repo.save(second);

    const all = repo.getAll();
    expect(all).toHaveLength(2);
    expect(all[0].id).toBe("b");
    expect(all[1].id).toBe("a");
  });

  it("removes a record by id", () => {
    const repo = new LocalStorageHistoryRepository();
    repo.save(makeRecord({ id: "keep" }));
    repo.save(makeRecord({ id: "drop" }));

    repo.remove("drop");

    const all = repo.getAll();
    expect(all).toHaveLength(1);
    expect(all[0].id).toBe("keep");
  });

  it("clears all records", () => {
    const repo = new LocalStorageHistoryRepository();
    repo.save(makeRecord());
    repo.clear();

    expect(repo.getAll()).toEqual([]);
  });

  it("survives corrupted storage content", () => {
    window.localStorage.setItem("loan-emi-calculator::history::v1", "not json");
    const repo = new LocalStorageHistoryRepository();

    expect(repo.getAll()).toEqual([]);
  });
});
