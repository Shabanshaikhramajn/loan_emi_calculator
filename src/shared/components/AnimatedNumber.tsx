import { useAnimatedNumber } from "@/shared/hooks/useAnimatedNumber";

interface AnimatedNumberProps {
  value: number;
  format: (value: number) => string;
  className?: string;
}

/**
 * Counts up to `value` with an easing animation.
 *
 * Screen readers get only the final value (the animating copy is
 * `aria-hidden`), so they never announce dozens of intermediate numbers.
 */
export function AnimatedNumber({ value, format, className }: AnimatedNumberProps) {
  const animatedValue = useAnimatedNumber(value);

  return (
    <span className={className}>
      <span aria-hidden="true">{format(animatedValue)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
