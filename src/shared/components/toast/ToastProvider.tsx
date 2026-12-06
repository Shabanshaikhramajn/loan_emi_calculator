import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "@/core/i18n/useTranslation";
import { ANIMATION_MS, TOAST_CONFIG } from "@/shared/constants/ui.constants";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";
import { cx } from "@/shared/utils/classNames";
import { ToastContext, type ToastContextValue, type ToastOptions, type ToastTone } from "./ToastContext";

interface ToastEntry extends ToastOptions {
  id: number;
  tone: ToastTone;
}

const TONE_ICON: Readonly<Record<ToastTone, string>> = {
  success: "✓",
  info: "i",
  danger: "!",
};

const DEFAULT_TONE: ToastTone = "success";

/**
 * Owns the notification queue and renders the toast stack.
 * Any component can raise a toast through `useToast()` without knowing how
 * or where toasts are displayed (Observer-style decoupling).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextIdRef = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((options: ToastOptions) => {
    nextIdRef.current += 1;
    const entry: ToastEntry = { ...options, id: nextIdRef.current, tone: options.tone ?? DEFAULT_TONE };
    setToasts((current) => [...current, entry].slice(-TOAST_CONFIG.MAX_VISIBLE));
    return entry.id;
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" role="region" aria-label={t("toast.region")} aria-live="polite">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} dismissLabel={t("toast.dismiss")} onRemove={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

interface ToastItemProps {
  toast: ToastEntry;
  dismissLabel: string;
  onRemove: (id: number) => void;
}

/**
 * A single notification. It auto-dismisses after TOAST_CONFIG.DURATION_MS,
 * pauses while hovered or focused (so there's time to hit "Undo"), and plays
 * an exit animation before it is removed.
 */
function ToastItem({ toast, dismissLabel, onRemove }: ToastItemProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  // Bumped on resume so the progress bar restarts in step with the timer.
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (isPaused || isLeaving) return undefined;
    const timer = window.setTimeout(() => setIsLeaving(true), TOAST_CONFIG.DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [isPaused, isLeaving, cycle]);

  useEffect(() => {
    if (!isLeaving) return undefined;
    const timer = window.setTimeout(() => onRemove(toast.id), prefersReducedMotion ? 0 : ANIMATION_MS.TOAST_EXIT);
    return () => window.clearTimeout(timer);
  }, [isLeaving, onRemove, prefersReducedMotion, toast.id]);

  const pause = (): void => setIsPaused(true);
  const resume = (): void => {
    setIsPaused(false);
    setCycle((value) => value + 1);
  };

  const handleAction = (): void => {
    toast.action?.onClick();
    setIsLeaving(true);
  };

  return (
    <div
      role="status"
      className={cx("toast", `toast--${toast.tone}`, isLeaving && "toast--leaving", isPaused && "toast--paused")}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      <span className="toast__icon" aria-hidden="true">
        {TONE_ICON[toast.tone]}
      </span>
      <p className="toast__message">{toast.message}</p>
      {toast.action ? (
        <button type="button" className="toast__action" onClick={handleAction}>
          {toast.action.label}
        </button>
      ) : null}
      <button type="button" className="toast__close" onClick={() => setIsLeaving(true)} aria-label={dismissLabel}>
        ×
      </button>
      <span
        key={cycle}
        className="toast__progress"
        style={{ animationDuration: `${TOAST_CONFIG.DURATION_MS}ms` }}
        aria-hidden="true"
      />
    </div>
  );
}
