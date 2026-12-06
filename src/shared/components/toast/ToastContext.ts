import { createContext } from "react";

export type ToastTone = "success" | "info" | "danger";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  message: string;
  tone?: ToastTone;
  /** Optional inline action, e.g. "Undo". Clicking it also dismisses the toast. */
  action?: ToastAction;
}

export interface ToastContextValue {
  /** Shows a notification and returns its id. */
  show: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
