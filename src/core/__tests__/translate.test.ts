import { describe, expect, it } from "vitest";
import { en } from "@/core/i18n/locales/en";
import { hi } from "@/core/i18n/locales/hi";
import { extractPlaceholders, interpolate, resolveMessage, translate } from "@/core/i18n/translate";

describe("interpolate", () => {
  it("replaces every {{placeholder}} with its value", () => {
    expect(interpolate("{{a}} + {{b}} = {{c}}", { a: 1, b: 2, c: "3" })).toBe("1 + 2 = 3");
  });

  it("tolerates whitespace inside the braces", () => {
    expect(interpolate("Hello {{ name }}", { name: "Shaban" })).toBe("Hello Shaban");
  });

  it("leaves unknown placeholders visible so missing data is obvious", () => {
    expect(interpolate("Total: {{amount}}", {})).toBe("Total: {{amount}}");
  });

  it("returns the template unchanged when no params are given", () => {
    expect(interpolate("No params {{here}}")).toBe("No params {{here}}");
  });
});

describe("resolveMessage", () => {
  it("walks a dot-separated key through the dictionary", () => {
    expect(resolveMessage(en, "form.amount.label")).toBe("Loan amount");
  });

  it("returns undefined for a key that does not exist or points at a branch", () => {
    expect(resolveMessage(en, "form.nope")).toBeUndefined();
    expect(resolveMessage(en, "form.amount")).toBeUndefined();
  });
});

describe("translate", () => {
  it("uses the active dictionary", () => {
    expect(translate(hi, en, "nav.history")).toBe("इतिहास");
  });

  it("falls back to the default dictionary, then to the key itself", () => {
    const partial = { ...hi, nav: { ...hi.nav, history: undefined } } as unknown as typeof hi;
    expect(translate(partial, en, "nav.history")).toBe("History");
    expect(translate(hi, en, "does.not.exist")).toBe("does.not.exist");
  });

  it("interpolates params into the translated message", () => {
    expect(translate(en, en, "history.viewAll", { count: 7 })).toBe("View all (7)");
    expect(translate(hi, en, "history.viewAll", { count: 7 })).toBe("सभी देखें (7)");
  });
});

describe("extractPlaceholders", () => {
  it("lists placeholder names in sorted order", () => {
    expect(extractPlaceholders("{{b}} then {{a}}")).toEqual(["a", "b"]);
    expect(extractPlaceholders("plain text")).toEqual([]);
  });
});
