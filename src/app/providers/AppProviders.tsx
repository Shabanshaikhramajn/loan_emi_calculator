import type { ReactNode } from "react";
import { I18nProvider } from "@/core/i18n/I18nProvider";
import { ThemeProvider } from "@/core/theme/ThemeProvider";
import { HistoryProvider } from "@/features/history";
import { ToastProvider } from "@/shared/components/toast/ToastProvider";
import type { AppContainer } from "../container";
import { CalculatorWithHistory } from "./CalculatorWithHistory";

interface AppProvidersProps {
  container: AppContainer;
  children: ReactNode;
}

/**
 * Stacks every provider in dependency order. Services are passed in as props
 * from the container (constructor-style injection), so features never reach
 * for globals:
 *
 *   Theme → I18n → Toasts (translated labels) → History → Calculator (records into history)
 */
export function AppProviders({ container, children }: AppProvidersProps) {
  return (
    <ThemeProvider storage={container.storage}>
      <I18nProvider storage={container.storage}>
        <ToastProvider>
          <HistoryProvider service={container.historyService}>
            <CalculatorWithHistory service={container.calculatorService}>{children}</CalculatorWithHistory>
          </HistoryProvider>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
