import { useId } from "react";
import type { ReactNode, Ref } from "react";
import { cx } from "@/shared/utils/classNames";
import { staggerStyle } from "@/shared/utils/stagger";

interface CardProps {
  title?: ReactNode;
  /** Extra controls rendered at the right of the card header (badges, buttons). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Position in the entrance sequence; cards animate in one after another. */
  staggerIndex?: number;
  ref?: Ref<HTMLElement>;
}

/** Surface container with an optional header. Labelled by its title for screen readers. */
export function Card({ title, actions, children, className, staggerIndex = 0, ref }: CardProps) {
  const titleId = useId();

  return (
    <section
      ref={ref}
      className={cx("card", "animate-in", className)}
      style={staggerStyle(staggerIndex)}
      aria-labelledby={title ? titleId : undefined}
    >
      {title || actions ? (
        <header className="card__header">
          {title ? (
            <h2 id={titleId} className="card__title">
              {title}
            </h2>
          ) : null}
          {actions ? <div className="card__actions">{actions}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
