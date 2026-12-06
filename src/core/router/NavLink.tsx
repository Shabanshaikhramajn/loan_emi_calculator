import type { MouseEvent, ReactNode } from "react";
import { navigate } from "./hashRouter";
import { useCurrentPath } from "./useRouter";

const PRIMARY_MOUSE_BUTTON = 0;

interface NavLinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  /** Added to `className` while `to` is the current route. */
  activeClassName?: string;
  ariaLabel?: string;
}

/**
 * Client-side navigation link.
 *
 * It still renders a real `href`, so "open in new tab", middle-click and
 * keyboard activation all behave like a normal link; only plain left-clicks
 * are intercepted.
 */
export function NavLink({ to, children, className = "", activeClassName = "is-active", ariaLabel }: NavLinkProps) {
  const isActive = useCurrentPath() === to;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>): void => {
    const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (isModifiedClick || event.button !== PRIMARY_MOUSE_BUTTON) return;
    event.preventDefault();
    navigate(to);
  };

  return (
    <a
      href={`#${to}`}
      className={isActive ? `${className} ${activeClassName}`.trim() : className}
      aria-current={isActive ? "page" : undefined}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
