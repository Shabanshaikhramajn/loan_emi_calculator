interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  showError?: boolean;
  placeholder?: string;
  suffix?: string;
  hint?: string;
}

/**
 * Reusable, validated numeric input. Presentational only — it has no
 * idea what field it represents or what the rules are; that lives in
 * LoanValidator. This keeps the component reusable and the validation
 * logic in one place (Single Responsibility).
 */
export function NumberField({ id, label, value, onChange, error, showError = true, placeholder, suffix, hint }: NumberFieldProps) {
  const displayError = showError ? error : undefined;

  return (
    <div className={`field${displayError ? " field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className="field__control">
        <input
          id={id}
          name={id}
          type="number"
          inputMode="decimal"
          step="any"
          min="0"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(displayError)}
          aria-describedby={displayError ? `${id}-error` : hint ? `${id}-hint` : undefined}
        />
        {suffix ? <span className="field__suffix">{suffix}</span> : null}
      </div>
      {displayError ? (
        <p id={`${id}-error`} className="field__error" role="alert">
          {displayError}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
