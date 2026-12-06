import { useTranslation } from "@/core/i18n/useTranslation";

/** Friendly placeholder with a gently animated illustration, shown before the first calculation. */
export function EmptyResults() {
  const { t } = useTranslation();

  return (
    <div className="empty-results">
      <div className="empty-results__art" aria-hidden="true">
        <span className="empty-results__ring" />
        <span className="empty-results__ring empty-results__ring--inner" />
        <span className="empty-results__symbol">₹</span>
      </div>
      <h3 className="empty-results__title">{t("results.emptyTitle")}</h3>
      <p className="empty-results__body">{t("results.emptyBody")}</p>
    </div>
  );
}
