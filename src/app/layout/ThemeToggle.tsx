import { useTranslation } from "@/core/i18n/useTranslation";
import { THEME } from "@/core/theme/theme.constants";
import { useTheme } from "@/core/theme/useTheme";

/** Sun/moon button; the icon spins in each time the theme flips. */
export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === THEME.DARK;
  const label = isDark ? t("theme.toLight") : t("theme.toDark");

  return (
    <button type="button" className="icon-button theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
      <span key={theme} className="theme-toggle__icon" aria-hidden="true">
        {isDark ? "☀️" : "🌙"}
      </span>
    </button>
  );
}
