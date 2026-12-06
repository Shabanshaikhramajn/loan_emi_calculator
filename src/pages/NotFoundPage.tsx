import { useTranslation } from "@/core/i18n/useTranslation";
import { NavLink } from "@/core/router/NavLink";
import { ROUTES } from "@/core/router/routes";
import { Card } from "@/shared/components/Card";

/** Shown for any unknown route. */
export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <Card className="not-found">
      <span className="not-found__code" aria-hidden="true">
        404
      </span>
      <h2 className="card__title">{t("notFound.title")}</h2>
      <p>{t("notFound.body")}</p>
      <NavLink to={ROUTES.CALCULATOR} className="btn btn--primary">
        {t("notFound.back")}
      </NavLink>
    </Card>
  );
}
