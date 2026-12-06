import { MEDIA_QUERY } from "@/shared/constants/ui.constants";
import { useMediaQuery } from "./useMediaQuery";

/**
 * True when the user has asked the OS to minimise motion. JavaScript-driven
 * animations (count-ups, exit delays) check this; CSS animations are switched
 * off globally by a media query in animations.css.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery(MEDIA_QUERY.REDUCED_MOTION);
}
