import type { ComponentProps } from "react";
import { cx } from "@/shared/utils/classNames";

type ButtonVariant = "primary" | "ghost" | "danger";
type ButtonSize = "md" | "sm";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/**
 * The single button primitive used across the app, so every button shares
 * the same hover lift, press feedback and focus ring. Accepts `ref` directly
 * (React 19) and every native <button> attribute.
 */
export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={cx("btn", `btn--${variant}`, size === "sm" && "btn--sm", className)} {...rest} />;
}
