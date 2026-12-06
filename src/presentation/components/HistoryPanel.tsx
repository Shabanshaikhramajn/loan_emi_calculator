import type { HistoryRecord } from "../../domain/entities/HistoryRecord";
import { HistoryItem } from "./HistoryItem";

interface HistoryPanelProps {
  history: HistoryRecord[];
  onReuse: (record: HistoryRecord) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({ history, onReuse, onRemove, onClear }: HistoryPanelProps) {
  return (
    <section className="card history-panel">
      <div className="history-panel__header">
        <h2 className="card__title">History</h2>
        {history.length > 0 ? (
          <button type="button" className="btn btn--ghost btn--small btn--danger" onClick={onClear}>
            Clear all
          </button>
        ) : null}
      </div>

      {history.length === 0 ? (
        <p className="history-panel__empty">Calculations you run will show up here so you can revisit or reuse them.</p>
      ) : (
        <ul className="history-panel__list">
          {history.map((record) => (
            <HistoryItem key={record.id} record={record} onReuse={onReuse} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}
