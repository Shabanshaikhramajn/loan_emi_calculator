import { useEffect } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { Router } from "@/core/router/Router";
import { useCurrentPath } from "@/core/router/useRouter";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { APP_ROUTES, NAV_ITEMS } from "../routes";
import { Footer } from "./Footer";
import { Header } from "./Header";

const MAIN_CONTENT_ID = "main-content";
const TITLE_SEPARATOR = " · ";

/** Page chrome: skip link, header, routed content and footer. */
export function AppLayout() {
  const { t } = useTranslation();
  const path = useCurrentPath();

  // Keep the browser tab title in sync with the page and the language.
  useEffect(() => {
    const navItem = NAV_ITEMS.find((item) => item.path === path);
    const pageTitle = navItem ? t(navItem.labelKey) : t("notFound.title");
    document.title = `${pageTitle}${TITLE_SEPARATOR}${t("app.name")}`;
  }, [path, t]);

  // Start each page at the top, like a normal navigation.
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [path]);

  return (
    <div className="app-shell">
      <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
        {t("app.skipToContent")}
      </a>
      <Header />
      <main id={MAIN_CONTENT_ID} className="app-main" tabIndex={-1}>
        <Router routes={APP_ROUTES} fallback={NotFoundPage} />
      </main>
      <Footer />
    </div>
  );
}
