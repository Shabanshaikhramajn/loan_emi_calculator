import { describe, expect, it } from "vitest";
import { BrowserStorage } from "@/core/storage/BrowserStorage";
import { MemoryStorage } from "@/core/storage/MemoryStorage";

describe("MemoryStorage", () => {
  it("stores, reads and removes values", () => {
    const storage = new MemoryStorage();
    expect(storage.get("missing")).toBeNull();

    storage.set("key", "value");
    expect(storage.get("key")).toBe("value");

    storage.remove("key");
    expect(storage.get("key")).toBeNull();
  });
});

describe("BrowserStorage", () => {
  it("delegates to the Web Storage API", () => {
    const storage = new BrowserStorage(window.localStorage);
    storage.set("greeting", "namaste");
    expect(window.localStorage.getItem("greeting")).toBe("namaste");
    expect(storage.get("greeting")).toBe("namaste");
  });

  it("never throws when the browser blocks storage", () => {
    const failing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota exceeded");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    } as unknown as Storage;
    const storage = new BrowserStorage(failing);

    expect(storage.get("anything")).toBeNull();
    expect(() => storage.set("key", "value")).not.toThrow();
    expect(() => storage.remove("key")).not.toThrow();
  });
});
