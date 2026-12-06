import { round2 } from "@/core/utils/math";
import { MONTHS_PER_YEAR } from "@/core/utils/time";
import { CALCULATION_METHOD, PERCENT_DIVISOR, type CalculationMethod } from "../../domain/constants/loan.constants";
import type { ILoanCalculationStrategy } from "../../domain/contracts/ILoanCalculationStrategy";
import { EMIResult, type AmortizationEntry } from "../../domain/entities/EMIResult";
import type { Loan } from "../../domain/entities/Loan";

/**
 * Flat-rate method: interest is charged on the full original principal for
 * the whole tenure, no matter how much has been repaid.
 *
 *   Total interest = P × annual rate × years
 *   EMI            = (P + total interest) ÷ n
 *
 * Simpler to quote, but noticeably more expensive than reducing balance at
 * the same headline rate — which this app makes visible side by side.
 */
export class FlatRateStrategy implements ILoanCalculationStrategy {
  readonly method: CalculationMethod = CALCULATION_METHOD.FLAT;

  calculate(loan: Loan): EMIResult {
    const years = loan.tenureMonths / MONTHS_PER_YEAR;
    const totalInterest = (loan.principal * loan.annualInterestRate * years) / PERCENT_DIVISOR;
    const totalPayment = loan.principal + totalInterest;
    const emi = totalPayment / loan.tenureMonths;

    return new EMIResult(
      this.method,
      round2(emi),
      round2(totalInterest),
      round2(totalPayment),
      this.buildSchedule(loan, totalInterest),
    );
  }

  private buildSchedule(loan: Loan, totalInterest: number): AmortizationEntry[] {
    // Every month repays the same principal slice and the same interest slice.
    const principalShare = loan.principal / loan.tenureMonths;
    const interestShare = round2(totalInterest / loan.tenureMonths);
    const schedule: AmortizationEntry[] = [];
    let balance = loan.principal;

    for (let month = 1; month <= loan.tenureMonths; month += 1) {
      const isFinalMonth = month === loan.tenureMonths;
      const principalComponent = isFinalMonth ? balance : principalShare;
      balance = Math.max(0, round2(balance - principalComponent));

      schedule.push({
        month,
        principalComponent: round2(principalComponent),
        interestComponent: interestShare,
        remainingBalance: balance,
      });
    }

    return schedule;
  }
}
