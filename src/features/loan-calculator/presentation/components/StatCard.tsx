import { AnimatedNumber } from "@/shared/components/AnimatedNumber";
import { cx } from "@/shared/utils/classNames";
import { staggerStyle } from "@/shared/utils/stagger";

interface StatCardProps {
  label: string;
  value: number;
  format: (value: number) => string;
  highlight?: boolean;
  staggerIndex: number;
}

/** A labelled headline figure that counts up when it appears. */
export function StatCard({ label, value, format, highlight = false, staggerIndex }: StatCardProps) {
  return (
    <div className={cx("stat-card", "animate-in", highlight && "stat-card--highlight")} style={staggerStyle(staggerIndex)}>
      <span className="stat-card__label">{label}</span>
      <AnimatedNumber className="stat-card__value" value={value} format={format} />
    </div>
  );
}
