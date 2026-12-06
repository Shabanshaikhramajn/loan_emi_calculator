import { useEffect, useRef, useState } from "react";
import { ANIMATION_MS } from "@/shared/constants/ui.constants";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** Fast start, gentle landing — feels natural for numbers settling on a value. */
function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

/**
 * Animates a number from its previous value to `target` using
 * requestAnimationFrame. On first mount it counts up from 0.
 * Returns `target` immediately when the user prefers reduced motion.
 */
export function useAnimatedNumber(target: number, durationMs: number = ANIMATION_MS.COUNT_UP): number {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayed, setDisplayed] = useState(0);
  const displayedRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const startValue = displayedRef.current;
    const startTime = performance.now();
    let frameId = 0;

    const step = (now: number): void => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const next = startValue + (target - startValue) * easeOutCubic(progress);
      displayedRef.current = next;
      setDisplayed(next);
      if (progress < 1) frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs, prefersReducedMotion]);

  return prefersReducedMotion ? target : displayed;
}
