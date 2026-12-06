import { describe, expect, it } from "vitest";
import { createFormatters } from "@/core/i18n/formatters";
import { DICTIONARIES } from "@/core/i18n/dictionaries";
import { INTL_LOCALE, LOCALE, type Locale } from "@/core/i18n/i18n.constants";
import type { TranslateFn } from "@/core/i18n/i18n.types";
import { isLocale, resolveInitialLocale } from "@/core/i18n/locale";
import { translate } from "@/core/i18n/translate";

function formattersFor(locale: Locale) {
  const t: TranslateFn = (key, params) => translate(DICTIONARIES[locale], DICTIONARIES[LOCALE.EN], key, params);
  return createFormatters(INTL_LOCALE[locale], t);
}

describe("resolveInitialLocale", () => {
  it("prefers a valid saved choice", () => {
    expect(resolveInitialLocale("hi", "en-US")).toBe("hi");
  });

  it("falls back to the browser language when nothing valid is saved", () => {
    expect(resolveInitialLocale(null, "hi-IN")).toBe("hi");
    expect(resolveInitialLocale("klingon", "hi")).toBe("hi");
  });

  it("falls back to the default locale for unsupported browser languages", () => {
    expect(resolveInitialLocale(null, "fr-FR")).toBe("en");
    expect(resolveInitialLocale(null, undefined)).toBe("en");
  });

  it("isLocale only accepts supported locale codes", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("hi")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(42)).toBe(false);
  });
});

describe("createFormatters", () => {
  it("formats rupees with Indian digit grouping (lakh/crore)", () => {
    expect(formattersFor(LOCALE.EN).currency(1_000_000)).toBe("₹10,00,000");
    expect(formattersFor(LOCALE.HI).currency(1_000_000)).toBe("₹10,00,000");
  });

  it("formats percentages and plain numbers", () => {
    const formatters = formattersFor(LOCALE.EN);
    expect(formatters.percent(8.5)).toBe("8.5%");
    expect(formatters.number(1234.567)).toBe("1,234.57");
  });

  it("formats tenure in the active language", () => {
    const english = formattersFor(LOCALE.EN);
    expect(english.tenure(7)).toBe("7 mo");
    expect(english.tenure(24)).toBe("2 yr");
    expect(english.tenure(30)).toBe("2 yr 6 mo");

    const hindi = formattersFor(LOCALE.HI);
    expect(hindi.tenure(7)).toBe("7 माह");
    expect(hindi.tenure(24)).toBe("2 वर्ष");
    expect(hindi.tenure(30)).toBe("2 वर्ष 6 माह");
  });
});
