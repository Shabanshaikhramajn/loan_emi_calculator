import type { ILoanCalculationStrategy } from "../../domain/interfaces/ILoanCalculationStrategy";
import type { Loan } from "../../domain/entities/Loan";
import type { AmortizationEntry } from "../../domain/entities/EMIResult";
import { EMIResult } from "../../domain/entities/EMIResult";
import type { CalculationMethod } from "../../domain/constants";
import { round2 } from "../utils/money";

/**
 * The standard amortizing-loan method used by banks for home, auto
 * and personal loans: interest is charged on the outstanding balance
 * each month, so the interest portion of the EMI shrinks over time
 * while the principal portion grows.
 */
export class ReducingBalanceStrategy implements ILoanCalculationStrategy {
  readonly name: CalculationMethod = "reducing";

  calculate(loan: Loan): EMIResult {
    const r = loan.monthlyInterestRate;
    const n = loan.tenureMonths;
    const p = loan.principal;

    const emi = r === 0 ? p / n : (p * r * (1 + r) ** n) / ((1 + r) ** n - 1);

    const schedule: AmortizationEntry[] = [];
    let balance = p;

    for (let month = 1; month <= n; month += 1) {
      const interestComponent = balance * r;
      const isLast = month === n;
      const principalComponent = isLast ? balance : emi - interestComponent;
      balance = Math.max(0, balance - principalComponent);

      schedule.push({
        month,
        principalComponent: round2(principalComponent),
        interestComponent: round2(interestComponent),
        remainingBalance: round2(balance),
      });
    }

    const totalPayment = schedule.reduce((sum, entry) => sum + entry.principalComponent + entry.interestComponent, 0);
    const totalInterest = totalPayment - p;

    return new EMIResult(round2(emi), round2(totalInterest), round2(totalPayment), schedule);
  }
}
