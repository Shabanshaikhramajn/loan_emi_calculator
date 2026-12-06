import { useRef } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { KEYBOARD_KEY } from "@/shared/constants/ui.constants";
import { cx } from "@/shared/utils/classNames";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  /** Accessible name when `label` is not plain text (e.g. an abbreviation). */
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "md" | "sm";
  className?: string;
}

/**
 * Pill-style single-choice control with a sliding highlight.
 *
 * Implements the WAI-ARIA radio-group pattern: one tab stop, and arrow keys
 * (plus Home/End) move the selection — so it works fully from the keyboard.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  const select = (index: number): void => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    buttonRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const lastIndex = options.length - 1;
    const nextIndexByKey: Record<string, number> = {
      [KEYBOARD_KEY.ARROW_RIGHT]: activeIndex === lastIndex ? 0 : activeIndex + 1,
      [KEYBOARD_KEY.ARROW_DOWN]: activeIndex === lastIndex ? 0 : activeIndex + 1,
      [KEYBOARD_KEY.ARROW_LEFT]: activeIndex === 0 ? lastIndex : activeIndex - 1,
      [KEYBOARD_KEY.ARROW_UP]: activeIndex === 0 ? lastIndex : activeIndex - 1,
      [KEYBOARD_KEY.HOME]: 0,
      [KEYBOARD_KEY.END]: lastIndex,
    };
    const nextIndex = nextIndexByKey[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    select(nextIndex);
  };

  const indicatorStyle = { "--count": options.length, "--index": activeIndex } as CSSProperties;

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx("segmented", size === "sm" && "segmented--sm", className)}
      style={indicatorStyle}
      onKeyDown={handleKeyDown}
    >
      <span className="segmented__indicator" aria-hidden="true" />
      {options.map((option, index) => {
        const isActive = index === activeIndex;
        return (
          <button
            key={option.value}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={option.ariaLabel}
            tabIndex={isActive ? 0 : -1}
            className={cx("segmented__option", isActive && "segmented__option--active")}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
