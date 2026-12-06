import type { en } from "./locales/en";

/** Recursively widens string-literal leaves to `string`: the shape every locale must match. */
type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

/** Structure every translation file must implement (derived from the English dictionary). */
export type TranslationDictionary = Widen<typeof en>;

/** Builds dot-separated paths to every leaf string, e.g. "form.amount.label". */
type LeafPaths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : LeafPaths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/**
 * Every valid translation key. Typos such as `t("form.amout.label")` are
 * compile errors, not blank text at runtime.
 */
export type TranslationKey = LeafPaths<typeof en>;

/** Values substituted into `{{placeholder}}` slots. */
export type TranslationParams = Readonly<Record<string, string | number>>;

export type TranslateFn = (key: TranslationKey, params?: TranslationParams) => string;
