type ClassNamePart = string | false | null | undefined;

/** Joins truthy class names: cx("btn", isActive && "btn--active") → "btn btn--active". */
export function cx(...parts: ClassNamePart[]): string {
  return parts.filter(Boolean).join(" ");
}
