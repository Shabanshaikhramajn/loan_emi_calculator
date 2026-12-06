import type { ILoanCalculationStrategy } from "../../domain/interfaces/ILoanCalculationStrategy";
import type { Loan } from "../../domain/entities/Loan";
import type { AmortizationEntry } from "../../domain/entities/EMIResult";
import { EMIResult } from "../../domain/entities/EMIResult";
import type { CalculationMethod } from "../../domain/constants";
import { round2 } from "../utils/money";

/**
 * Flat-rate method: interest is charged on the full original principal
 * for the whole tenure, regardless of how much has been repaid. Common
 * for some consumer and vehicle loans. Produces a higher effective rate
 * than reducing balance for the same quoted percentage.
 */
export class FlatRateStrategy implements ILoanCalculationStrategy {
  readonly name: CalculationMethod = "flat";

  calculate(loan: Loan): EMIResult {
    const n = loan.tenureMonths;
    const p = loan.principal;

    const totalInterest = (p * loan.annualInterestRate * (n / 12)) / 100;
    const totalPayment = p + totalInterest;
    const emi = totalPayment / n;

    const flatPrincipalShare = p / n;
    const flatInterestShare = totalInterest / n;

    const schedule: AmortizationEntry[] = [];
    let balance = p;

    for (let month = 1; month <= n; month += 1) {
      const isLast = month === n;
      const principalComponent = isLast ? balance : flatPrincipalShare;
      balance = Math.max(0, round2(balance - principalComponent));

      schedule.push({
        month,
        principalComponent: round2(principalComponent),
        interestComponent: round2(flatInterestShare),
        remainingBalance: balance,
      });
    }

    return new EMIResult(round2(emi), round2(totalInterest), round2(totalPayment), schedule);
  }
}
