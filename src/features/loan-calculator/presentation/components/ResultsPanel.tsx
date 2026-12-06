import type { Ref } from "react";
import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import type { TranslationKey } from "@/core/i18n/i18n.types";
import { Card } from "@/shared/components/Card";
import { staggerStyle } from "@/shared/utils/stagger";
import { METHOD_LABEL_KEY } from "../constants/form.constants";
import type { CalculationSnapshot } from "../state/calculatorReducer";
import { useCalculator } from "../state/useCalculator";
import { BreakdownChart } from "./BreakdownChart";
import { EmptyResults } from "./EmptyResults";
import { ScheduleTable } from "./ScheduleTable";
import { StatCard } from "./StatCard";

interface ResultsPanelProps {
  /** Lets the page scroll the results into view on small screens. */
  ref?: Ref<HTMLElement>;
}

/** Shows the latest calculation, or an empty state before the first one. */
export function ResultsPanel({ ref }: ResultsPanelProps) {
  const { t } = useTranslation();
  const { calculation, isStale } = useCalculator();

  return (
    <Card
      ref={ref}
      className="results-panel"
      staggerIndex={1}
      title={t("results.title")}
      actions={isStale ? <span className="badge badge--warning">{t("results.stale")}</span> : null}
    >
      {/* Keyed by calculation id: every new result remounts and replays its entrance animations. */}
      {calculation ? <ResultsContent key={calculation.id} calculation={calculation} /> : <EmptyResults />}
    </Card>
  );
}

interface StatDefinition {
  labelKey: TranslationKey;
  value: number;
  highlight?: boolean;
}

function ResultsContent({ calculation }: { calculation: CalculationSnapshot }) {
  const { t } = useTranslation();
  const formatters = useFormatters();
  const { request, result } = calculation;

  const stats: StatDefinition[] = [
    { labelKey: "results.monthlyEmi", value: result.emi, highlight: true },
    { labelKey: "results.totalInterest", value: result.totalInterest },
    { labelKey: "results.totalPayment", value: result.totalPayment },
    { labelKey: "results.principal", value: request.principal },
  ];

  return (
    <div className="results-content">
      <div className="results-overview">
        <div className="stat-grid">
          {stats.map((stat, index) => (
            <StatCard
              key={stat.labelKey}
              label={t(stat.labelKey)}
              value={stat.value}
              format={formatters.currency}
              highlight={stat.highlight}
              staggerIndex={index}
            />
          ))}
        </div>

        <div className="animate-in" style={staggerStyle(stats.length)}>
          <BreakdownChart principal={request.principal} totalInterest={result.totalInterest} />
        </div>
      </div>

      <p className="results-panel__meta">
        <span className="tag">{t("results.methodUsed", { method: t(METHOD_LABEL_KEY[result.method]) })}</span>
        <span className="tag">{formatters.percent(request.annualInterestRate)}</span>
        <span className="tag">{formatters.tenure(request.tenureMonths)}</span>
      </p>

      <ScheduleTable schedule={result.schedule} />
    </div>
  );
}
