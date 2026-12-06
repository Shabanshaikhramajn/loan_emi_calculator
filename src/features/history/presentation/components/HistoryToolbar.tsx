import { useId } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { CALCULATION_METHODS, METHOD_LABEL_KEY } from "@/features/loan-calculator";
import { SegmentedControl, type SegmentedOption } from "@/shared/components/SegmentedControl";
import { HISTORY_FILTER_ALL, type HistoryFilter, type HistoryMethodFilter } from "../utils/filterHistory";

interface HistoryToolbarProps {
  filter: HistoryFilter;
  onChange: (filter: HistoryFilter) => void;
}

/** Search box plus a method filter for the History page. */
export function HistoryToolbar({ filter, onChange }: HistoryToolbarProps) {
  const { t } = useTranslation();
  const searchId = useId();

  const methodOptions: SegmentedOption<HistoryMethodFilter>[] = [
    { value: HISTORY_FILTER_ALL, label: t("history.filterAll") },
    ...CALCULATION_METHODS.map((method) => ({ value: method, label: t(METHOD_LABEL_KEY[method]) })),
  ];

  return (
    <div className="history-toolbar">
      <div className="search">
        <label htmlFor={searchId} className="sr-only">
          {t("history.searchLabel")}
        </label>
        <span className="search__icon" aria-hidden="true">
          ⌕
        </span>
        <input
          id={searchId}
          type="search"
          className="search__input"
          placeholder={t("history.searchPlaceholder")}
          value={filter.query}
          onChange={(event) => onChange({ ...filter, query: event.target.value })}
        />
      </div>
      <SegmentedControl
        size="sm"
        options={methodOptions}
        value={filter.method}
        onChange={(method) => onChange({ ...filter, method })}
        ariaLabel={t("history.filterLabel")}
      />
    </div>
  );
}
