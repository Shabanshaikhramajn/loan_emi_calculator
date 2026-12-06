import { useTranslation } from "@/core/i18n/useTranslation";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="app-footer">
      <p>{t("app.footer")}</p>
    </footer>
  );
}
