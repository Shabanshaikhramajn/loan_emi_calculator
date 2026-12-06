import type { CSSProperties } from "react";
import { clamp } from "@/core/utils/math";

const FULL_PERCENT = 100;

interface RangeSliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  /** Receives the slider's string value so it can flow straight into form state. */
  onChange: (value: string) => void;
  ariaLabel: string;
  /** Human-friendly value for screen readers, e.g. "₹25,00,000". */
  ariaValueText?: string;
}

/**
 * Styled range input bound to the same value as its text field.
 *
 * The slider covers a comfortable everyday range; typed values outside it are
 * still allowed (validation has the final say) — the thumb simply rests at
 * the nearest end. The filled part of the track is driven by `--fill`.
 */
export function RangeSlider({ value, min, max, step, onChange, ariaLabel, ariaValueText }: RangeSliderProps) {
  const safeValue = Number.isFinite(value) && value > 0 ? clamp(value, min, max) : min;
  const fillPercent = ((safeValue - min) / (max - min)) * FULL_PERCENT;

  return (
    <input
      type="range"
      className="range"
      min={min}
      max={max}
      step={step}
      value={safeValue}
      onChange={(event) => onChange(event.target.value)}
      aria-label={ariaLabel}
      aria-valuetext={ariaValueText}
      style={{ "--fill": `${fillPercent}%` } as CSSProperties}
    />
  );
}
