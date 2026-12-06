import { LOCALE, type Locale } from "./i18n.constants";
import type { TranslationDictionary } from "./i18n.types";
import { en } from "./locales/en";
import { hi } from "./locales/hi";

/**
 * Registry of every loaded translation file.
 * Adding a language = add a locale file, register it here, and add its
 * entry to LOCALE / INTL_LOCALE — no component changes needed (Open/Closed).
 */
export const DICTIONARIES: Readonly<Record<Locale, TranslationDictionary>> = {
  [LOCALE.EN]: en,
  [LOCALE.HI]: hi,
};
