import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { STORAGE_KEYS } from "@/core/config/storage.config";
import type { IKeyValueStorage } from "@/core/storage/IKeyValueStorage";
import { ThemeContext, type ThemeContextValue } from "./ThemeContext";
import { DARK_SCHEME_QUERY, THEME, THEME_ATTRIBUTE, type Theme } from "./theme.constants";

interface ThemeProviderProps {
  storage: IKeyValueStorage;
  children: ReactNode;
}

function isTheme(value: unknown): value is Theme {
  return value === THEME.LIGHT || value === THEME.DARK;
}

/** Saved preference first, then the operating system's colour scheme. */
function resolveInitialTheme(storage: IKeyValueStorage): Theme {
  const stored = storage.get(STORAGE_KEYS.THEME);
  if (isTheme(stored)) return stored;
  const prefersDark = typeof window !== "undefined" && window.matchMedia?.(DARK_SCHEME_QUERY).matches;
  return prefersDark ? THEME.DARK : THEME.LIGHT;
}

/** Applies the light/dark theme to <html> and remembers the user's choice. */
export function ThemeProvider({ storage, children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => resolveInitialTheme(storage));

  useEffect(() => {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
    storage.set(STORAGE_KEYS.THEME, theme);
  }, [storage, theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === THEME.LIGHT ? THEME.DARK : THEME.LIGHT));
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
