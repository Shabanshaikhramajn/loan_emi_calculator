import { useCallback } from "react";
import type { Formatters } from "@/core/i18n/formatters";
import { useFormatters } from "@/core/i18n/useFormatters";
import { useTranslation } from "@/core/i18n/useTranslation";
import type { LoanField, ValidationIssue } from "../../domain/validation/validation.types";

/** How each field's limit is displayed inside its message (₹ for money, plain number otherwise). */
const LIMIT_FORMATTER: Readonly<Record<LoanField, (formatters: Formatters, limit: number) => string>> = {
  principal: (formatters, limit) => formatters.currency(limit),
  annualInterestRate: (formatters, limit) => formatters.number(limit),
  tenureMonths: (formatters, limit) => formatters.number(limit),
};

/**
 * Turns a domain ValidationIssue (a code + limit) into a sentence in the
 * user's language, e.g. { code: "tooLow", limit: 1000 } →
 * "Loan amount must be at least ₹1,000." / "लोन राशि कम से कम ₹1,000 होनी चाहिए।"
 */
export function useValidationMessage(): (field: LoanField, issue: ValidationIssue | undefined) => string | undefined {
  const { t } = useTranslation();
  const formatters = useFormatters();

  return useCallback(
    (field, issue) => {
      if (!issue) return undefined;
      const limit = issue.limit === undefined ? "" : LIMIT_FORMATTER[field](formatters, issue.limit);
      return t(`validation.${field}.${issue.code}`, { limit });
    },
    [formatters, t],
  );
}
