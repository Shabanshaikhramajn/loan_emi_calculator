import { createContext } from "react";
import type { Locale } from "./i18n.constants";
import type { TranslateFn } from "./i18n.types";

export interface I18nContextValue {
  locale: Locale;
  /** BCP-47 tag for Intl APIs, e.g. "hi-IN". */
  intlLocale: string;
  setLocale: (locale: Locale) => void;
  t: TranslateFn;
}

/**
 * Kept in its own module (no component exports) so React Fast Refresh can
 * hot-reload the provider without resetting every consumer's state.
 */
export const I18nContext = createContext<I18nContextValue | null>(null);
