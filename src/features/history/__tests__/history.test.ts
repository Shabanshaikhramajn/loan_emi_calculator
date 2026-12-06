import { describe, expect, it } from "vitest";
import { MemoryStorage } from "@/core/storage/MemoryStorage";
import { CALCULATION_METHOD } from "@/features/loan-calculator";
import { HistoryService } from "../application/HistoryService";
import { isHistoryRecord, toCalculationRequest, toHistoryEntry, type HistoryRecord, type NewHistoryEntry } from "../domain/HistoryRecord";
import { StorageHistoryRepository } from "../infrastructure/StorageHistoryRepository";
import { filterHistory, HISTORY_FILTER_ALL } from "../presentation/utils/filterHistory";

const STORAGE_KEY = "test::history";

const ENTRY: NewHistoryEntry = {
  principal: 100_000,
  annualInterestRate: 10,
  tenureMonths: 12,
  calculationMethod: CALCULATION_METHOD.REDUCING,
  emi: 8791.59,
  totalInterest: 5499.08,
  totalPayment: 105_499.08,
};

function makeRecord(id: string, overrides: Partial<HistoryRecord> = {}): HistoryRecord {
  return { ...ENTRY, id, createdAt: "2026-01-01T00:00:00.000Z", ...overrides };
}

/** Deterministic service: ids "id-1", "id-2", … and a clock that ticks one minute per call. */
function makeService(storage = new MemoryStorage(), maxEntries = 50) {
  let counter = 0;
  let minutes = 0;
  return new HistoryService(new StorageHistoryRepository(storage, maxEntries, STORAGE_KEY), {
    generateId: () => `id-${++counter}`,
    now: () => new Date(Date.UTC(2026, 0, 1, 0, minutes++)),
  });
}

describe("StorageHistoryRepository", () => {
  it("returns an empty list when nothing is stored", () => {
    expect(new StorageHistoryRepository(new MemoryStorage(), 50, STORAGE_KEY).getAll()).toEqual([]);
  });

  it("saves newest-first and caps the list at maxEntries", () => {
    const repository = new StorageHistoryRepository(new MemoryStorage(), 2, STORAGE_KEY);
    repository.save(makeRecord("a"));
    repository.save(makeRecord("b"));
    repository.save(makeRecord("c"));
    expect(repository.getAll().map((record) => record.id)).toEqual(["c", "b"]);
  });

  it("replaces a record with the same id instead of duplicating it", () => {
    const repository = new StorageHistoryRepository(new MemoryStorage(), 50, STORAGE_KEY);
    repository.save(makeRecord("a", { emi: 1 }));
    repository.save(makeRecord("a", { emi: 2 }));
    expect(repository.getAll()).toHaveLength(1);
    expect(repository.getAll()[0]?.emi).toBe(2);
  });

  it("removes one record, or clears them all", () => {
    const repository = new StorageHistoryRepository(new MemoryStorage(), 50, STORAGE_KEY);
    repository.save(makeRecord("keep"));
    repository.save(makeRecord("drop"));
    repository.remove("drop");
    expect(repository.getAll().map((record) => record.id)).toEqual(["keep"]);
    repository.clear();
    expect(repository.getAll()).toEqual([]);
  });

  it("survives corrupted JSON and filters out malformed records", () => {
    const storage = new MemoryStorage();
    const repository = new StorageHistoryRepository(storage, 50, STORAGE_KEY);

    storage.set(STORAGE_KEY, "{not json");
    expect(repository.getAll()).toEqual([]);

    storage.set(STORAGE_KEY, JSON.stringify([makeRecord("ok"), { id: "broken" }, null, "text"]));
    expect(repository.getAll().map((record) => record.id)).toEqual(["ok"]);
  });
});

describe("HistoryService", () => {
  it("assigns an id and timestamp when recording", () => {
    const record = makeService().record(ENTRY);
    expect(record).toMatchObject({ ...ENTRY, id: "id-1", createdAt: "2026-01-01T00:00:00.000Z" });
  });

  it("lists records newest first", () => {
    const service = makeService();
    service.record(ENTRY);
    service.record({ ...ENTRY, principal: 200_000 });
    expect(service.list().map((record) => record.id)).toEqual(["id-2", "id-1"]);
  });

  it("restore() puts a removed record back with its original id (undo)", () => {
    const service = makeService();
    const record = service.record(ENTRY);
    service.remove(record.id);
    expect(service.list()).toEqual([]);

    service.restore(record);
    expect(service.list()).toEqual([record]);
  });

  it("clear() removes everything", () => {
    const service = makeService();
    service.record(ENTRY);
    service.record(ENTRY);
    service.clear();
    expect(service.list()).toEqual([]);
  });
});

describe("HistoryRecord helpers", () => {
  it("isHistoryRecord validates the full shape", () => {
    expect(isHistoryRecord(makeRecord("x"))).toBe(true);
    expect(isHistoryRecord({ ...makeRecord("x"), emi: "8791" })).toBe(false);
    expect(isHistoryRecord({ ...makeRecord("x"), calculationMethod: "balloon" })).toBe(false);
    expect(isHistoryRecord(null)).toBe(false);
  });

  it("maps between calculations and history entries in both directions", () => {
    const request = { principal: 100_000, annualInterestRate: 10, tenureMonths: 12, method: CALCULATION_METHOD.REDUCING };
    const result = { method: request.method, emi: 8791.59, totalInterest: 5499.08, totalPayment: 105_499.08, schedule: [] };
    const entry = toHistoryEntry(request, result);

    expect(entry).toEqual(ENTRY);
    expect(toCalculationRequest(makeRecord("x"))).toEqual(request);
  });
});

describe("filterHistory", () => {
  const records = [
    makeRecord("home", { principal: 5_000_000, annualInterestRate: 8.5 }),
    makeRecord("car", { principal: 800_000, annualInterestRate: 9.5, calculationMethod: CALCULATION_METHOD.FLAT }),
  ];

  it("returns everything for an empty query and the 'all' filter", () => {
    expect(filterHistory(records, { query: "", method: HISTORY_FILTER_ALL })).toHaveLength(2);
  });

  it("filters by method", () => {
    const flatOnly = filterHistory(records, { query: "", method: CALCULATION_METHOD.FLAT });
    expect(flatOnly.map((record) => record.id)).toEqual(["car"]);
  });

  it("matches amounts typed with ₹, commas or spaces", () => {
    expect(filterHistory(records, { query: "₹ 50,00,000", method: HISTORY_FILTER_ALL }).map((r) => r.id)).toEqual(["home"]);
  });

  it("matches the interest rate", () => {
    expect(filterHistory(records, { query: "9.5", method: HISTORY_FILTER_ALL }).map((r) => r.id)).toEqual(["car"]);
  });
});
