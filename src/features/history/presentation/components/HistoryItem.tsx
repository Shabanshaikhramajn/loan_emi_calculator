import { useEffect, useState } from "react";
import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import { METHOD_LABEL_KEY } from "@/features/loan-calculator";
import { Button } from "@/shared/components/Button";
import { ANIMATION_MS } from "@/shared/constants/ui.constants";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";
import { cx } from "@/shared/utils/classNames";
import { staggerStyle } from "@/shared/utils/stagger";
import type { HistoryRecord } from "../../domain/HistoryRecord";

interface HistoryItemProps {
  record: HistoryRecord;
  staggerIndex: number;
  onReuse: (record: HistoryRecord) => void;
  onDelete: (record: HistoryRecord) => void;
}

/**
 * One saved calculation. Deleting plays a short exit animation first, then
 * notifies the parent — so the card visibly collapses instead of vanishing.
 */
export function HistoryItem({ record, staggerIndex, onReuse, onDelete }: HistoryItemProps) {
  const { t } = useTranslation();
  const formatters = useFormatters();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isLeaving, setIsLeaving] = useState(false);
  const amount = formatters.currency(record.principal);

  useEffect(() => {
    if (!isLeaving) return undefined;
    const timer = window.setTimeout(() => onDelete(record), prefersReducedMotion ? 0 : ANIMATION_MS.HISTORY_EXIT);
    return () => window.clearTimeout(timer);
  }, [isLeaving, onDelete, prefersReducedMotion, record]);

  return (
    <li className={cx("history-item", "animate-in", isLeaving && "history-item--leaving")} style={staggerStyle(staggerIndex)}>
      <div className="history-item__main">
        <div className="history-item__summary">
          <span className="history-item__amount">{amount}</span>
          <span className="history-item__meta">
            {formatters.percent(record.annualInterestRate)} · {formatters.tenure(record.tenureMonths)}
          </span>
          <span className="tag tag--subtle">{t(METHOD_LABEL_KEY[record.calculationMethod])}</span>
        </div>
        <div className="history-item__result">
          <span className="history-item__emi">{t("history.perMonth", { amount: formatters.currency(record.emi) })}</span>
          <span className="history-item__interest">
            {t("history.plusInterest", { amount: formatters.currency(record.totalInterest) })}
          </span>
        </div>
      </div>

      <div className="history-item__footer">
        <time className="history-item__date" dateTime={record.createdAt}>
          {formatters.date(record.createdAt)}
        </time>
        <div className="history-item__actions">
          <Button variant="ghost" size="sm" onClick={() => onReuse(record)} aria-label={t("history.reuseLabel", { amount })}>
            {t("history.reuse")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="btn--text-danger"
            disabled={isLeaving}
            onClick={() => setIsLeaving(true)}
            aria-label={t("history.deleteLabel", { amount })}
          >
            {t("history.delete")}
          </Button>
        </div>
      </div>
    </li>
  );
}
