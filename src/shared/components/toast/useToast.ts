import { useContext } from "react";
import { ToastContext, type ToastContextValue } from "./ToastContext";

/** Raise notifications from anywhere: `toast.show({ message, action })`. */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
