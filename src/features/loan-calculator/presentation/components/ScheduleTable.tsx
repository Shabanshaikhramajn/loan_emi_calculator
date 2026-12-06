import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import { staggerStyle } from "@/shared/utils/stagger";
import type { AmortizationEntry } from "../../domain/entities/EMIResult";
import { summarizeByYear } from "../utils/schedule";

const SCHEDULE_VIEW = {
  YEARLY: "yearly",
  MONTHLY: "monthly",
} as const;

type ScheduleView = (typeof SCHEDULE_VIEW)[keyof typeof SCHEDULE_VIEW];

const FULL_PERCENT = 100;

interface ScheduleTableProps {
  schedule: readonly AmortizationEntry[];
}

/**
 * Repayment schedule with a yearly / monthly switch. The yearly view adds a
 * mini bar showing how each year's payments split between principal and
 * interest — you can watch interest shrink as the loan matures.
 */
export function ScheduleTable({ schedule }: ScheduleTableProps) {
  const { t } = useTranslation();
  const formatters = useFormatters();
  const [view, setView] = useState<ScheduleView>(SCHEDULE_VIEW.YEARLY);
  const yearly = useMemo(() => summarizeByYear(schedule), [schedule]);

  const viewOptions = [
    { value: SCHEDULE_VIEW.YEARLY, label: t("schedule.yearly") },
    { value: SCHEDULE_VIEW.MONTHLY, label: t("schedule.monthly") },
  ] satisfies { value: ScheduleView; label: string }[];

  return (
    <div className="schedule">
      <div className="schedule__header">
        <h3 className="schedule__title">{t("schedule.title")}</h3>
        <SegmentedControl size="sm" options={viewOptions} value={view} onChange={setView} ariaLabel={t("schedule.viewLabel")} />
      </div>

      <div className="schedule__table-wrap" tabIndex={0}>
        <table key={view} className="schedule__table">
          {view === SCHEDULE_VIEW.YEARLY ? (
            <>
              <thead>
                <tr>
                  <th scope="col">{t("schedule.year")}</th>
                  <th scope="col">{t("schedule.principalPaid")}</th>
                  <th scope="col">{t("schedule.interestPaid")}</th>
                  <th scope="col" className="schedule__split-col">
                    {t("schedule.split")}
                  </th>
                  <th scope="col">{t("schedule.closingBalance")}</th>
                </tr>
              </thead>
              <tbody>
                {yearly.map((row, index) => {
                  const paid = row.principalPaid + row.interestPaid;
                  const principalShare = paid > 0 ? (row.principalPaid / paid) * FULL_PERCENT : 0;
                  return (
                    <tr key={row.year} className="schedule__row" style={staggerStyle(index)}>
                      <td>{t("schedule.yearValue", { year: row.year })}</td>
                      <td>{formatters.currency(row.principalPaid)}</td>
                      <td>{formatters.currency(row.interestPaid)}</td>
                      <td className="schedule__split-col">
                        <span className="split-bar" aria-hidden="true">
                          <span className="split-bar__principal" style={{ "--share": `${principalShare}%` } as CSSProperties} />
                        </span>
                      </td>
                      <td>{formatters.currency(row.closingBalance)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </>
          ) : (
            <>
              <thead>
                <tr>
                  <th scope="col">{t("schedule.month")}</th>
                  <th scope="col">{t("schedule.principal")}</th>
                  <th scope="col">{t("schedule.interest")}</th>
                  <th scope="col">{t("schedule.balance")}</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((entry, index) => (
                  <tr key={entry.month} className="schedule__row" style={staggerStyle(index)}>
                    <td>{entry.month}</td>
                    <td>{formatters.currency(entry.principalComponent)}</td>
                    <td>{formatters.currency(entry.interestComponent)}</td>
                    <td>{formatters.currency(entry.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </>
          )}
        </table>
      </div>
    </div>
  );
}
