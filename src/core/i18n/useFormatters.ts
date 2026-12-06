import { useMemo } from "react";
import { createFormatters, type Formatters } from "./formatters";
import { useTranslation } from "./useTranslation";

/** Formatters for the active locale, rebuilt only when the language changes. */
export function useFormatters(): Formatters {
  const { intlLocale, t } = useTranslation();
  return useMemo(() => createFormatters(intlLocale, t), [intlLocale, t]);
}
