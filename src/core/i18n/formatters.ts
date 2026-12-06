import { MONTHS_PER_YEAR } from "@/core/utils/time";
import { CURRENCY_CODE } from "./i18n.constants";
import type { TranslateFn } from "./i18n.types";

const MAX_FRACTION_DIGITS = 2;

/** Locale-aware display formatters used throughout the UI. */
export interface Formatters {
  currency(value: number): string;
  number(value: number): string;
  percent(value: number): string;
  date(isoTimestamp: string): string;
  /** Human-readable tenure, e.g. 30 → "2 yr 6 mo" / "2 वर्ष 6 माह". */
  tenure(months: number): string;
}

/**
 * Builds formatters for one locale.
 *
 * `Intl` formatter construction is comparatively expensive, so each
 * formatter is created once here and reused for every value.
 */
export function createFormatters(intlLocale: string, t: TranslateFn): Formatters {
  const currencyFormat = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: CURRENCY_CODE,
    maximumFractionDigits: MAX_FRACTION_DIGITS,
    // "₹10,00,000" rather than "₹10,00,000.00", while "₹21,247.40" keeps its paise.
    trailingZeroDisplay: "stripIfInteger",
  });
  const numberFormat = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: MAX_FRACTION_DIGITS });
  const dateFormat = new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return {
    currency: (value) => currencyFormat.format(value),
    number: (value) => numberFormat.format(value),
    percent: (value) => `${numberFormat.format(value)}%`,
    date: (isoTimestamp) => dateFormat.format(new Date(isoTimestamp)),
    tenure: (months) => {
      const years = Math.floor(months / MONTHS_PER_YEAR);
      const remainingMonths = months % MONTHS_PER_YEAR;
      if (years === 0) return t("tenure.months", { count: remainingMonths });
      if (remainingMonths === 0) return t("tenure.years", { count: years });
      return t("tenure.yearsMonths", { years, months: remainingMonths });
    },
  };
}
