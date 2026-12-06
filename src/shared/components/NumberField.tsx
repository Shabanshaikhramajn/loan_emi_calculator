import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { formatAmountInput, parseAmountInput } from "@/shared/utils/amountInput";
import { cx } from "@/shared/utils/classNames";

interface NumberFieldProps {
  id: string;
  label: string;
  /** Raw value as a plain numeric string ("1000000"), never pre-formatted. */
  value: string;
  onChange: (value: string) => void;
  /** Already-translated message; rendered in place of the hint when present. */
  error?: string;
  hint?: string;
  placeholder?: string;
  /** Short text inside the input on the left, e.g. "₹". */
  prefix?: string;
  /** Short text inside the input on the right, e.g. "%". */
  suffix?: string;
  /** Control rendered beside the input, e.g. a unit switcher. */
  addon?: ReactNode;
  /** Rendered under the input, e.g. a slider bound to the same value. */
  children?: ReactNode;
  /**
   * Display with digit grouping while typing ("1000000" shows as "10,00,000").
   * `onChange` still receives plain digits, so callers never see the commas.
   */
  grouped?: boolean;
  /**
   * Changing this key replays the shake animation — the form bumps it on
   * every rejected submit so invalid fields visibly "nudge" the user.
   */
  shakeKey?: string;
}

/**
 * Labelled numeric input with hint/error text, optional prefix/suffix and
 * slots for an addon and a slider. Purely presentational: it doesn't know
 * which field it represents or what the rules are (Single Responsibility).
 */
export function NumberField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  prefix,
  suffix,
  addon,
  children,
  grouped = false,
  shakeKey = "",
}: NumberFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const displayValue = grouped ? formatAmountInput(value) : value;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  // Re-inserting commas re-renders the text, which would otherwise jump the
  // caret to the start. Pinning it to the end covers the common case
  // (typing or deleting digits from the right).
  useEffect(() => {
    const input = inputRef.current;
    if (grouped && input && document.activeElement === input) {
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, [grouped, displayValue]);

  return (
    <div className={cx("field", error && "field--error")}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>

      <div className={cx("field__row", Boolean(addon) && "field__row--with-addon")}>
        <div key={shakeKey} className={cx("field__control", error && shakeKey && "field__control--shake")}>
          {prefix ? (
            <span className="field__affix field__affix--prefix" aria-hidden="true">
              {prefix}
            </span>
          ) : null}
          <input
            ref={inputRef}
            id={id}
            name={id}
            className={cx("field__input", prefix && "field__input--with-prefix", suffix && "field__input--with-suffix")}
            type={grouped ? "text" : "number"}
            inputMode="decimal"
            autoComplete="off"
            step={grouped ? undefined : "any"}
            min={grouped ? undefined : 0}
            value={displayValue}
            placeholder={placeholder}
            onChange={(event) => onChange(grouped ? parseAmountInput(event.target.value) : event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
          />
          {suffix ? (
            <span className="field__affix field__affix--suffix" aria-hidden="true">
              {suffix}
            </span>
          ) : null}
        </div>
        {addon}
      </div>

      {children}

      {error ? (
        <p id={`${id}-error`} className="field__message field__message--error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field__message">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
