/**
 * Helpers for the "readable amount" input: the user sees `10,00,000` while
 * typing, but form state only ever holds the plain digits `1000000`.
 *
 * Indian digit grouping (lakh/crore) is used regardless of UI language,
 * because amounts are always in rupees.
 */
const AMOUNT_GROUPING_LOCALE = "en-IN";
const DECIMAL_POINT = ".";
const LEADING_ZEROS = /^0+(?=\d)/;
const NON_NUMERIC_CHARACTERS = /[^\d.]/g;
const ALL_DECIMAL_POINTS = /\./g;

/** "1000000" → "10,00,000"; "1234.5" → "1,234.5"; "" → "". */
export function formatAmountInput(raw: string): string {
  if (!raw) return "";

  const [integerPartRaw = "", decimalPart] = raw.split(DECIMAL_POINT);
  const integerPart = integerPartRaw.replace(LEADING_ZEROS, "");

  if (integerPart === "") {
    // The user typed only a decimal point so far ("." → "0.").
    return decimalPart === undefined ? "" : `0${DECIMAL_POINT}${decimalPart}`;
  }

  const grouped = Number(integerPart).toLocaleString(AMOUNT_GROUPING_LOCALE);
  return decimalPart === undefined ? grouped : `${grouped}${DECIMAL_POINT}${decimalPart}`;
}

/**
 * Inverse of `formatAmountInput`: strips grouping commas and any other
 * non-numeric characters, keeping at most one decimal point.
 * "10,00,000" → "1000000"; "₹ 1,2.3.4" → "12.34".
 */
export function parseAmountInput(display: string): string {
  const cleaned = display.replace(NON_NUMERIC_CHARACTERS, "");
  const firstDecimalPoint = cleaned.indexOf(DECIMAL_POINT);
  if (firstDecimalPoint === -1) return cleaned;

  const beforePoint = cleaned.slice(0, firstDecimalPoint + 1);
  const afterPoint = cleaned.slice(firstDecimalPoint + 1).replace(ALL_DECIMAL_POINTS, "");
  return beforePoint + afterPoint;
}
