import { round2 } from "@/core/utils/math";
import { CALCULATION_METHOD, type CalculationMethod } from "../../domain/constants/loan.constants";
import type { ILoanCalculationStrategy } from "../../domain/contracts/ILoanCalculationStrategy";
import { EMIResult, type AmortizationEntry } from "../../domain/entities/EMIResult";
import type { Loan } from "../../domain/entities/Loan";

/**
 * Reducing-balance (amortising) method — the standard for home, auto and
 * personal loans. Interest each month is charged only on what is still
 * owed, so the interest share of the EMI shrinks over time.
 *
 *   EMI = P × r × (1 + r)ⁿ / ((1 + r)ⁿ − 1)
 *
 * where P = principal, r = monthly rate (fraction), n = tenure in months.
 */
export class ReducingBalanceStrategy implements ILoanCalculationStrategy {
  readonly method: CalculationMethod = CALCULATION_METHOD.REDUCING;

  calculate(loan: Loan): EMIResult {
    const emi = this.computeEmi(loan);
    const schedule = this.buildSchedule(loan, emi);

    const totalPayment = schedule.reduce((sum, entry) => sum + entry.principalComponent + entry.interestComponent, 0);
    const totalInterest = totalPayment - loan.principal;

    return new EMIResult(this.method, round2(emi), round2(totalInterest), round2(totalPayment), schedule);
  }

  private computeEmi(loan: Loan): number {
    const { principal, tenureMonths: n, monthlyInterestRate: r } = loan;
    // At 0% interest the formula divides by zero; the EMI is simply an equal split.
    if (r === 0) return principal / n;
    const growth = (1 + r) ** n;
    return (principal * r * growth) / (growth - 1);
  }

  private buildSchedule(loan: Loan, emi: number): AmortizationEntry[] {
    const schedule: AmortizationEntry[] = [];
    let balance = loan.principal;

    for (let month = 1; month <= loan.tenureMonths; month += 1) {
      const interestComponent = balance * loan.monthlyInterestRate;
      // The final instalment clears whatever is left, absorbing rounding drift.
      const isFinalMonth = month === loan.tenureMonths;
      const principalComponent = isFinalMonth ? balance : emi - interestComponent;
      balance = Math.max(0, balance - principalComponent);

      schedule.push({
        month,
        principalComponent: round2(principalComponent),
        interestComponent: round2(interestComponent),
        remainingBalance: round2(balance),
      });
    }

    return schedule;
  }
}
