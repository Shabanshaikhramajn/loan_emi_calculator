import type { CSSProperties } from "react";
import { MAX_STAGGER_INDEX } from "@/shared/constants/ui.constants";

/**
 * Inline style that sets the `--stagger` CSS variable read by `.animate-in`,
 * so sibling elements enter one after another instead of all at once.
 */
export function staggerStyle(index: number): CSSProperties {
  return { "--stagger": Math.min(index, MAX_STAGGER_INDEX) } as CSSProperties;
}
