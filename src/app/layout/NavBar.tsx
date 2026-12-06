import { useTranslation } from "@/core/i18n/useTranslation";
import { NavLink } from "@/core/router/NavLink";
import { NAV_ITEMS } from "../routes";

/** Main navigation tabs; the active tab is marked with `aria-current="page"`. */
export function NavBar() {
  const { t } = useTranslation();

  return (
    <nav className="nav" aria-label={t("nav.label")}>
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.path} to={item.path} className="nav__link">
          <span className="nav__icon" aria-hidden="true">
            {item.icon}
          </span>
          {t(item.labelKey)}
        </NavLink>
      ))}
    </nav>
  );
}
