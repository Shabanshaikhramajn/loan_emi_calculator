import type { HistoryRecord } from "../../domain/HistoryRecord";
import { HistoryItem } from "./HistoryItem";

interface HistoryListProps {
  records: readonly HistoryRecord[];
  emptyMessage: string;
  onReuse: (record: HistoryRecord) => void;
  onDelete: (record: HistoryRecord) => void;
}

/** Responsive grid of saved calculations, or an empty-state message. */
export function HistoryList({ records, emptyMessage, onReuse, onDelete }: HistoryListProps) {
  if (records.length === 0) {
    return (
      <div className="history-empty">
        <span className="history-empty__icon" aria-hidden="true">
          🗂️
        </span>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="history-list">
      {records.map((record, index) => (
        <HistoryItem key={record.id} record={record} staggerIndex={index} onReuse={onReuse} onDelete={onDelete} />
      ))}
    </ul>
  );
}
