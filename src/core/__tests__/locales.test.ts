import { describe, expect, it } from "vitest";
import { DICTIONARIES } from "@/core/i18n/dictionaries";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@/core/i18n/i18n.constants";
import { collectKeys, extractPlaceholders, resolveMessage } from "@/core/i18n/translate";

/**
 * Guards translation quality for every supported language. The compiler
 * already rejects missing keys; these tests also catch empty strings and
 * mismatched placeholders, which the type system can't see.
 */
const referenceDictionary = DICTIONARIES[DEFAULT_LOCALE];
const referenceKeys = collectKeys(referenceDictionary).sort();

describe.each(SUPPORTED_LOCALES)("locale '%s'", (locale) => {
  const dictionary = DICTIONARIES[locale];

  it("has exactly the same keys as the default locale", () => {
    expect(collectKeys(dictionary).sort()).toEqual(referenceKeys);
  });

  it("has no empty translations", () => {
    const emptyKeys = referenceKeys.filter((key) => !resolveMessage(dictionary, key)?.trim());
    expect(emptyKeys).toEqual([]);
  });

  it("uses the same {{placeholders}} as the default locale for every key", () => {
    const mismatched = referenceKeys.filter((key) => {
      const expected = extractPlaceholders(resolveMessage(referenceDictionary, key) ?? "");
      const actual = extractPlaceholders(resolveMessage(dictionary, key) ?? "");
      return expected.join() !== actual.join();
    });
    expect(mismatched).toEqual([]);
  });
});
