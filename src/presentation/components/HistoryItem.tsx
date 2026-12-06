import type { HistoryRecord } from "../../domain/entities/HistoryRecord";
import { formatCurrency, formatDate, formatTenure } from "../utils/format";

interface HistoryItemProps {
  record: HistoryRecord;
  onReuse: (record: HistoryRecord) => void;
  onRemove: (id: string) => void;
}

export function HistoryItem({ record, onReuse, onRemove }: HistoryItemProps) {
  return (
    <li className="history-item">
      <div className="history-item__main">
        <div className="history-item__summary">
          <span className="history-item__amount">{formatCurrency(record.principal)}</span>
          <span className="history-item__meta">
            {record.annualInterestRate}% · {formatTenure(record.tenureMonths)} ·{" "}
            {record.calculationMethod === "reducing" ? "Reducing balance" : "Flat rate"}
          </span>
        </div>
        <div className="history-item__result">
          <span className="history-item__emi">{formatCurrency(record.emi)}/mo</span>
          <span className="history-item__interest">+{formatCurrency(record.totalInterest)} interest</span>
        </div>
      </div>
      <div className="history-item__footer">
        <time className="history-item__date">{formatDate(record.createdAt)}</time>
        <div className="history-item__actions">
          <button type="button" className="btn btn--ghost btn--small" onClick={() => onReuse(record)}>
            Reuse
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--small btn--danger"
            onClick={() => onRemove(record.id)}
            aria-label="Delete this entry"
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
