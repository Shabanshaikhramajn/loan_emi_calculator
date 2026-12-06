import { useTranslation } from "@/core/i18n/useTranslation";
import { NavLink } from "@/core/router/NavLink";
import { ROUTES } from "@/core/router/routes";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { NavBar } from "./NavBar";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { t } = useTranslation();

  return (
    <header className="app-header">
      <div className="app-header__top">
        <NavLink to={ROUTES.CALCULATOR} className="brand" activeClassName="">
          <span className="brand__badge" aria-hidden="true">
            ₹
          </span>
          <span className="brand__text">
            <span className="brand__name">{t("app.name")}</span>
            <span className="brand__tagline">{t("app.tagline")}</span>
          </span>
        </NavLink>
        <div className="app-header__controls">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
      <NavBar />
    </header>
  );
}
