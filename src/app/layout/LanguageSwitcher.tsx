import { LOCALE_NATIVE_NAME, LOCALE_SHORT_LABEL, SUPPORTED_LOCALES, type Locale } from "@/core/i18n/i18n.constants";
import { useTranslation } from "@/core/i18n/useTranslation";
import { SegmentedControl, type SegmentedOption } from "@/shared/components/SegmentedControl";

/** EN / हिं switch. Each option is labelled in its own language, as is convention. */
export function LanguageSwitcher() {
  const { t, locale, setLocale } = useTranslation();

  const options: SegmentedOption<Locale>[] = SUPPORTED_LOCALES.map((supported) => ({
    value: supported,
    label: LOCALE_SHORT_LABEL[supported],
    ariaLabel: LOCALE_NATIVE_NAME[supported],
  }));

  return <SegmentedControl size="sm" options={options} value={locale} onChange={setLocale} ariaLabel={t("language.label")} />;
}
