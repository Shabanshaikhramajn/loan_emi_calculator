import { useMemo, useState } from "react";
import type { EMIResult } from "../../domain/entities/EMIResult";
import { formatCurrency, formatNumber } from "../utils/format";
import { summarizeByYear } from "../utils/schedule";
import { BreakdownChart } from "./BreakdownChart";

interface ResultsPanelProps {
  result: EMIResult | null;
  principal: number;
}

export function ResultsPanel({ result, principal }: ResultsPanelProps) {
  const [showMonthly, setShowMonthly] = useState(false);
  const yearly = useMemo(() => (result ? summarizeByYear(result.schedule) : []), [result]);

  if (!result) {
    return (
      <section className="card results-panel results-panel--empty">
        <h2 className="card__title">Your EMI breakdown</h2>
        <p className="results-panel__placeholder">
          Fill in the loan details and press <strong>Calculate EMI</strong> to see your monthly installment, total
          interest payable, and a year-by-year repayment schedule.
        </p>
      </section>
    );
  }

  const interestShare = principal > 0 ? (result.totalInterest / principal) * 100 : 0;

  return (
    <section className="card results-panel">
      <h2 className="card__title">Your EMI breakdown</h2>

      <div className="stat-grid">
        <div className="stat-card stat-card--highlight">
          <span className="stat-card__label">Monthly EMI</span>
          <span className="stat-card__value">{formatCurrency(result.emi)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Total interest</span>
          <span className="stat-card__value">{formatCurrency(result.totalInterest)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Total payment</span>
          <span className="stat-card__value">{formatCurrency(result.totalPayment)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Principal</span>
          <span className="stat-card__value">{formatCurrency(principal)}</span>
        </div>
      </div>

      <div className="results-panel__chart-row">
        <BreakdownChart principal={principal} totalInterest={result.totalInterest} />
        <p className="results-panel__chart-note">
          Over the life of the loan you will pay <strong>{formatCurrency(result.totalInterest)}</strong> in interest on
          top of the <strong>{formatCurrency(principal)}</strong> you borrowed — that is{" "}
          <strong>{formatNumber(interestShare)}%</strong> of the principal.
        </p>
      </div>

      <div className="schedule">
        <div className="schedule__header">
          <h3>Repayment schedule</h3>
          <button type="button" className="btn btn--ghost btn--small" onClick={() => setShowMonthly((value) => !value)}>
            {showMonthly ? "Show yearly summary" : "Show month-by-month"}
          </button>
        </div>

        <div className="schedule__table-wrap">
          <table className="schedule__table">
            {showMonthly ? (
              <>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map((entry) => (
                    <tr key={entry.month}>
                      <td>{entry.month}</td>
                      <td>{formatCurrency(entry.principalComponent)}</td>
                      <td>{formatCurrency(entry.interestComponent)}</td>
                      <td>{formatCurrency(entry.remainingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            ) : (
              <>
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Principal paid</th>
                    <th>Interest paid</th>
                    <th>Balance at year end</th>
                  </tr>
                </thead>
                <tbody>
                  {yearly.map((row) => (
                    <tr key={row.year}>
                      <td>Year {row.year}</td>
                      <td>{formatCurrency(row.principalPaid)}</td>
                      <td>{formatCurrency(row.interestPaid)}</td>
                      <td>{formatCurrency(row.endingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
          </table>
        </div>
      </div>
    </section>
  );
}
