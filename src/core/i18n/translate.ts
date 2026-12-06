import type { TranslationDictionary, TranslationParams } from "./i18n.types";

/** Matches `{{name}}`, tolerating inner whitespace such as `{{ name }}`. */
const PLACEHOLDER_PATTERN = /\{\{\s*(\w+)\s*\}\}/g;
const KEY_SEPARATOR = ".";

/**
 * Replaces `{{name}}` placeholders with values from `params`.
 * Unknown placeholders are left visible on purpose, so missing data is easy
 * to spot instead of silently disappearing.
 */
export function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(PLACEHOLDER_PATTERN, (placeholder: string, name: string) =>
    name in params ? String(params[name]) : placeholder,
  );
}

/** Walks a dot-separated key ("form.amount.label") through a nested dictionary. */
export function resolveMessage(dictionary: TranslationDictionary, key: string): string | undefined {
  let node: unknown = dictionary;
  for (const segment of key.split(KEY_SEPARATOR)) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[segment];
  }
  return typeof node === "string" ? node : undefined;
}

/**
 * Translates `key` using the active dictionary, falling back to the default
 * dictionary and finally to the key itself — the UI never renders blank text.
 */
export function translate(
  dictionary: TranslationDictionary,
  fallbackDictionary: TranslationDictionary,
  key: string,
  params?: TranslationParams,
): string {
  const message = resolveMessage(dictionary, key) ?? resolveMessage(fallbackDictionary, key) ?? key;
  return interpolate(message, params);
}

/** Lists every leaf key of a dictionary. Used by tests to prove each locale is complete. */
export function collectKeys(node: unknown, prefix = ""): string[] {
  if (typeof node !== "object" || node === null) return [prefix];
  return Object.entries(node as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}${KEY_SEPARATOR}${key}` : key),
  );
}

/** Lists the placeholder names used in a message, e.g. "{{a}} and {{b}}" → ["a", "b"]. */
export function extractPlaceholders(message: string): string[] {
  return Array.from(message.matchAll(PLACEHOLDER_PATTERN), (match) => match[1] ?? "").sort();
}
