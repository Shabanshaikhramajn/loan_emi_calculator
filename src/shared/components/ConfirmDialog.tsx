import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { createPortal } from "react-dom";
import { KEYBOARD_KEY } from "@/shared/constants/ui.constants";
import { Button } from "./Button";

const FOCUSABLE_SELECTOR = "button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex='-1'])";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Accessible confirmation modal for destructive actions.
 *
 *  - rendered in a portal so it always sits above the page;
 *  - focus moves to the safe "Cancel" button, is trapped inside the dialog,
 *    and returns to the triggering element on close;
 *  - Escape and clicking the backdrop both cancel;
 *  - page scrolling is locked while open.
 */
export function ConfirmDialog({ open, ...contentProps }: ConfirmDialogProps) {
  if (!open) return null;
  return createPortal(<DialogContent {...contentProps} />, document.body);
}

type DialogContentProps = Omit<ConfirmDialogProps, "open">;

function DialogContent({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: DialogContentProps) {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === KEYBOARD_KEY.ESCAPE) {
      event.stopPropagation();
      onCancel();
    } else if (event.key === KEYBOARD_KEY.TAB) {
      trapFocus(event, dialogRef.current);
    }
  };

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
    // Only a click on the dimmed backdrop itself cancels — not clicks inside the panel.
    if (event.target === event.currentTarget) onCancel();
  };

  return (
    <div className="dialog-backdrop" onMouseDown={handleBackdropMouseDown}>
      <div
        ref={dialogRef}
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        onKeyDown={handleKeyDown}
      >
        <div className="dialog__icon" aria-hidden="true">
          !
        </div>
        <h2 id={titleId} className="dialog__title">
          {title}
        </h2>
        <p id={messageId} className="dialog__message">
          {message}
        </p>
        <div className="dialog__actions">
          <Button ref={cancelButtonRef} variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Keeps Tab / Shift+Tab cycling within the dialog's focusable elements. */
function trapFocus(event: KeyboardEvent<HTMLDivElement>, container: HTMLElement | null): void {
  if (!container) return;
  const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) return;

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
