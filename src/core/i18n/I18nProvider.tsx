import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { STORAGE_KEYS } from "@/core/config/storage.config";
import type { IKeyValueStorage } from "@/core/storage/IKeyValueStorage";
import { DICTIONARIES } from "./dictionaries";
import { I18nContext, type I18nContextValue } from "./I18nContext";
import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "./i18n.constants";
import type { TranslateFn } from "./i18n.types";
import { resolveInitialLocale } from "./locale";
import { translate } from "./translate";

interface I18nProviderProps {
  /** Where the chosen language is remembered between visits. */
  storage: IKeyValueStorage;
  children: ReactNode;
}

/**
 * Supplies the active language, a typed `t()` function and a way to switch
 * languages. The choice is persisted, and `<html lang>` is kept in sync for
 * screen readers, hyphenation and font selection.
 */
export function I18nProvider({ storage, children }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    resolveInitialLocale(storage.get(STORAGE_KEYS.LOCALE), typeof navigator === "undefined" ? undefined : navigator.language),
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      storage.set(STORAGE_KEYS.LOCALE, next);
    },
    [storage],
  );

  const t = useCallback<TranslateFn>(
    (key, params) => translate(DICTIONARIES[locale], DICTIONARIES[DEFAULT_LOCALE], key, params),
    [locale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, intlLocale: INTL_LOCALE[locale], setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
