interface BreakdownChartProps {
  principal: number;
  totalInterest: number;
}

const SIZE = 168;
const STROKE = 24;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Hand-rolled SVG donut chart (principal vs. interest share of the
 * total payment). No charting library needed for a single two-segment
 * ratio, which keeps the bundle small and the component dependency-free.
 */
export function BreakdownChart({ principal, totalInterest }: BreakdownChartProps) {
  const total = principal + totalInterest;
  const principalRatio = total > 0 ? principal / total : 0;
  const principalLength = CIRCUMFERENCE * principalRatio;
  const interestLength = CIRCUMFERENCE - principalLength;
  const principalPercent = Math.round(principalRatio * 100);

  return (
    <div className="breakdown-chart">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        role="img"
        aria-label={`Principal is ${principalPercent} percent of total payment, interest is ${100 - principalPercent} percent`}
      >
        <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
          <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" className="breakdown-chart__track" strokeWidth={STROKE} />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            className="breakdown-chart__segment breakdown-chart__segment--principal"
            strokeWidth={STROKE}
            strokeDasharray={`${principalLength} ${CIRCUMFERENCE - principalLength}`}
          />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            className="breakdown-chart__segment breakdown-chart__segment--interest"
            strokeWidth={STROKE}
            strokeDasharray={`${interestLength} ${CIRCUMFERENCE - interestLength}`}
            strokeDashoffset={-principalLength}
          />
        </g>
        <text x="50%" y="46%" textAnchor="middle" className="breakdown-chart__label">
          {principalPercent}%
        </text>
        <text x="50%" y="62%" textAnchor="middle" className="breakdown-chart__sublabel">
          principal
        </text>
      </svg>
      <ul className="breakdown-chart__legend">
        <li>
          <span className="legend-swatch legend-swatch--principal" aria-hidden="true" />
          Principal
        </li>
        <li>
          <span className="legend-swatch legend-swatch--interest" aria-hidden="true" />
          Interest
        </li>
      </ul>
    </div>
  );
}
