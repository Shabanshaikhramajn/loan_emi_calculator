import { describe, expect, it } from "vitest";
import { formatAmountInput, parseAmountInput } from "@/shared/utils/amountInput";

describe("formatAmountInput", () => {
  it.each([
    ["", ""],
    ["5", "5"],
    ["1000", "1,000"],
    ["100000", "1,00,000"],
    ["1000000", "10,00,000"],
    ["10000000", "1,00,00,000"],
  ])("groups %j as %j (Indian lakh/crore style)", (raw, expected) => {
    expect(formatAmountInput(raw)).toBe(expected);
  });

  it("keeps a decimal part exactly as typed, including a trailing point", () => {
    expect(formatAmountInput("1234.5")).toBe("1,234.5");
    expect(formatAmountInput("1234.")).toBe("1,234.");
    expect(formatAmountInput(".5")).toBe("0.5");
  });

  it("drops leading zeros", () => {
    expect(formatAmountInput("000250000")).toBe("2,50,000");
  });
});

describe("parseAmountInput", () => {
  it("strips grouping commas back to plain digits", () => {
    expect(parseAmountInput("10,00,000")).toBe("1000000");
  });

  it("ignores currency symbols, spaces and letters", () => {
    expect(parseAmountInput("₹ 2,50,000 rs")).toBe("250000");
  });

  it("keeps only the first decimal point", () => {
    expect(parseAmountInput("1.2.3")).toBe("1.23");
  });

  it("round-trips with formatAmountInput", () => {
    for (const raw of ["0", "999", "123456", "98765432", "1500.75"]) {
      expect(parseAmountInput(formatAmountInput(raw))).toBe(raw);
    }
  });
});
