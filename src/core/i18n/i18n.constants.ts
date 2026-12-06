/** Supported UI languages. */
export const LOCALE = {
  EN: "en",
  HI: "hi",
} as const;

export type Locale = (typeof LOCALE)[keyof typeof LOCALE];

export const SUPPORTED_LOCALES: readonly Locale[] = [LOCALE.EN, LOCALE.HI];

export const DEFAULT_LOCALE: Locale = LOCALE.EN;

/** BCP-47 tags handed to the `Intl` APIs for number, currency and date formatting. */
export const INTL_LOCALE: Readonly<Record<Locale, string>> = {
  [LOCALE.EN]: "en-IN",
  [LOCALE.HI]: "hi-IN",
};

/** Short labels for the language switcher, each written in its own script. */
export const LOCALE_SHORT_LABEL: Readonly<Record<Locale, string>> = {
  [LOCALE.EN]: "EN",
  [LOCALE.HI]: "हिं",
};

/** Full native names, used as accessible labels (never translated, by convention). */
export const LOCALE_NATIVE_NAME: Readonly<Record<Locale, string>> = {
  [LOCALE.EN]: "English",
  [LOCALE.HI]: "हिन्दी",
};

/** All amounts in the app are Indian rupees. */
export const CURRENCY_CODE = "INR";
