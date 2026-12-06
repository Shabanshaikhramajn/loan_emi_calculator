import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from "./i18n.constants";

const LANGUAGE_SUBTAG_SEPARATOR = "-";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && SUPPORTED_LOCALES.includes(value as Locale);
}

/**
 * Chooses the starting language, in priority order:
 *  1. the user's previously saved choice;
 *  2. the browser's language, if we support it ("hi-IN" → "hi");
 *  3. the default locale.
 */
export function resolveInitialLocale(storedLocale: string | null, browserLanguage: string | undefined): Locale {
  if (isLocale(storedLocale)) return storedLocale;
  const baseLanguage = browserLanguage?.toLowerCase().split(LANGUAGE_SUBTAG_SEPARATOR)[0];
  return isLocale(baseLanguage) ? baseLanguage : DEFAULT_LOCALE;
}
