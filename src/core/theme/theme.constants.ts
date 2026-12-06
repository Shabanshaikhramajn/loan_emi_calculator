export const THEME = {
  LIGHT: "light",
  DARK: "dark",
} as const;

export type Theme = (typeof THEME)[keyof typeof THEME];

/** Attribute on <html> that the CSS tokens key off: `:root[data-theme="dark"]`. */
export const THEME_ATTRIBUTE = "data-theme";

/** Used to pick a sensible default the first time someone visits. */
export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";
