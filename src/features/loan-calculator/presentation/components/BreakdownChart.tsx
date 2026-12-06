import { useState } from "react";
import type { CSSProperties } from "react";
import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import { cx } from "@/shared/utils/classNames";

/** SVG geometry. The ring is drawn with stroke-dasharray, so no charting library is needed. */
const SIZE = 150;
const STROKE_WIDTH = 22;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const CENTER = SIZE / 2;
const FULL_PERCENT = 100;

type Segment = "principal" | "interest";

interface BreakdownChartProps {
  principal: number;
  totalInterest: number;
}

/**
 * Donut chart of principal vs. interest.
 *  - Segments "draw" themselves on mount (CSS `donut-draw` keyframes).
 *  - Hovering or focusing a segment / legend item highlights it and shows
 *    its share and amount in the centre.
 */
export function BreakdownChart({ principal, totalInterest }: BreakdownChartProps) {
  const { t } = useTranslation();
  const formatters = useFormatters();
  const [activeSegment, setActiveSegment] = useState<Segment | null>(null);

  const total = principal + totalInterest;
  const principalRatio = total > 0 ? principal / total : 0;
  const principalPercent = Math.round(principalRatio * FULL_PERCENT);
  const interestPercent = FULL_PERCENT - principalPercent;
  const principalLength = CIRCUMFERENCE * principalRatio;
  const interestLength = CIRCUMFERENCE - principalLength;

  const segments: Record<Segment, { percent: number; amount: number; label: string }> = {
    principal: { percent: principalPercent, amount: principal, label: t("chart.principal") },
    interest: { percent: interestPercent, amount: totalInterest, label: t("chart.interest") },
  };
  const focused = segments[activeSegment ?? "principal"];

  const segmentProps = (segment: Segment, length: number, offset: number, delayed: boolean) => ({
    cx: CENTER,
    cy: CENTER,
    r: RADIUS,
    fill: "none",
    strokeWidth: STROKE_WIDTH,
    className: cx(
      "donut__segment",
      `donut__segment--${segment}`,
      delayed && "donut__segment--delayed",
      activeSegment !== null && activeSegment !== segment && "donut__segment--dimmed",
    ),
    style: {
      strokeDasharray: `${length} ${CIRCUMFERENCE - length}`,
      strokeDashoffset: offset,
      "--circumference": `${CIRCUMFERENCE}`,
    } as CSSProperties,
    onMouseEnter: () => setActiveSegment(segment),
    onMouseLeave: () => setActiveSegment(null),
  });

  return (
    <div className="donut">
      <svg
        className="donut__svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label={t("chart.label", { principal: principalPercent, interest: interestPercent })}
      >
        <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" strokeWidth={STROKE_WIDTH} className="donut__track" />
          <circle {...segmentProps("principal", principalLength, 0, false)} />
          <circle {...segmentProps("interest", interestLength, -principalLength, true)} />
        </g>
        <text key={activeSegment ?? "default"} x="50%" y="47%" textAnchor="middle" className="donut__value">
          {focused.percent}%
        </text>
        <text x="50%" y="61%" textAnchor="middle" className="donut__caption">
          {focused.label}
        </text>
      </svg>

      <ul className="donut__legend">
        {(Object.keys(segments) as Segment[]).map((segment) => (
          <li key={segment}>
            <button
              type="button"
              className={cx("donut__legend-item", activeSegment === segment && "donut__legend-item--active")}
              onMouseEnter={() => setActiveSegment(segment)}
              onMouseLeave={() => setActiveSegment(null)}
              onFocus={() => setActiveSegment(segment)}
              onBlur={() => setActiveSegment(null)}
            >
              <span className={`legend-swatch legend-swatch--${segment}`} aria-hidden="true" />
              <span className="donut__legend-label">{segments[segment].label}</span>
              <span className="donut__legend-amount">{formatters.currency(segments[segment].amount)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
