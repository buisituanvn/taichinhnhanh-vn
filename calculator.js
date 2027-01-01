/**
 * calculator.js - Pure financial calculation formulas (browser & Node.js compatible).
 * Zero external dependencies. Runs 100% client-side; collects zero personal data.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.FinanceCalc = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Regional minimum wage caps for unemployment insurance (BHTN = 20x regional min wage)
  // and base reference cap for BHXH/BHYT (20x reference base salary).
  const DEFAULT_BASE_SALARY_CAP = 50600000; // 20 x 2,530,000 VND (luong co so tu 01/7/2026, ND 161/2026/ND-CP)
  const REGION_BHTN_CAPS = {
    1: 106200000, // 20 x 5,310,000 VND (ND 293/2025/ND-CP, tu 01/01/2026)
    2: 94600000,  // 20 x 4,730,000 VND
    3: 82800000,  // 20 x 4,140,000 VND
    4: 74000000   // 20 x 3,700,000 VND
  };

  // 5-bracket progressive PIT table (Luat Thue TNCN 2025 so 109/2025/QH15, ap dung tu 01/01/2026)
  const PIT_BRACKETS = [
    { limit: 10000000, rate: 0.05 },
    { limit: 30000000, rate: 0.10 },
    { limit: 60000000, rate: 0.20 },
    { limit: 100000000, rate: 0.30 },
    { limit: Infinity, rate: 0.35 }
  ];

  function calculateSavings(opts) {
    const principal = Math.max(0, Number(opts.principal) || 0);
    const monthlyDeposit = Math.max(0, Number(opts.monthlyDeposit) || 0);
    const annualRatePct = Math.max(0, Number(opts.annualRatePct) || 0);
    const months = Math.max(1, Math.min(600, Math.round(Number(opts.months) || 1)));
    const compounding = opts.compounding === "simple" ? "simple" : "monthly";

    const monthlyRate = annualRatePct / 100 / 12;
    let balance = principal;
    let totalDeposited = principal;
    const schedule = [];

    if (compounding === "simple") {
      for (let m = 1; m <= months; m++) {
        if (m > 1) {
          totalDeposited += monthlyDeposit;
        }
      }
      let totalInterest = principal * monthlyRate * months;
      for (let m = 1; m <= months; m++) {
        if (m > 1) {
          const remainingMonths = months - m + 1;
          totalInterest += monthlyDeposit * monthlyRate * remainingMonths;
        }
      }
      balance = totalDeposited + totalInterest;
      schedule.push({
        month: months,
        deposited: Math.round(totalDeposited),
        interest: Math.round(totalInterest),
        balance: Math.round(balance)
      });
      return {
        totalDeposited: Math.round(totalDeposited),
        totalInterest: Math.round(totalInterest),
        finalBalance: Math.round(balance),
        effectiveGainPct: totalDeposited > 0 ? Number(((totalInterest / totalDeposited) * 100).toFixed(2)) : 0,
        schedule: schedule
      };
    }

    // Monthly compounding
    for (let m = 1; m <= months; m++) {
      if (m > 1 && monthlyDeposit > 0) {
        balance += monthlyDeposit;
        totalDeposited += monthlyDeposit;
      }
      const interestThisMonth = balance * monthlyRate;
      balance += interestThisMonth;

      if (m === 1 || m === months || m % 6 === 0 || months <= 12) {
        schedule.push({
          month: m,
          deposited: Math.round(totalDeposited),
          interest: Math.round(balance - totalDeposited),
          balance: Math.round(balance)
        });
      }
    }

    const totalInterest = balance - totalDeposited;
    return {
      totalDeposited: Math.round(totalDeposited),
      totalInterest: Math.round(totalInterest),
      finalBalance: Math.round(balance),
      effectiveGainPct: totalDeposited > 0 ? Number(((totalInterest / totalDeposited) * 100).toFixed(2)) : 0,
      schedule: schedule
    };
  }

  function calculateProgressiveTax(taxableIncome) {
    let remaining = Math.max(0, taxableIncome);
    let prevLimit = 0;
    let totalTax = 0;
    const breakdown = [];

    for (let i = 0; i < PIT_BRACKETS.length; i++) {
      const bracket = PIT_BRACKETS[i];
      if (remaining <= 0) break;
      const width = bracket.limit === Infinity ? remaining : bracket.limit - prevLimit;
      const chunk = Math.min(remaining, width);
      const tax = chunk * bracket.rate;
      totalTax += tax;
      breakdown.push({
        bracket: i + 1,
        ratePct: Math.round(bracket.rate * 100),
        taxablePart: Math.round(chunk),
        taxAmount: Math.round(tax)
      });
      remaining -= chunk;
      prevLimit = bracket.limit;
    }

    return {
      totalTax: Math.round(totalTax),
      breakdown: breakdown
    };
  }

  function calculateGrossToNet(opts) {
    const gross = Math.max(0, Number(opts.grossVnd) || 0);
    const dependents = Math.max(0, Math.round(Number(opts.dependents) || 0));
    const region = REGION_BHTN_CAPS[opts.region] ? Number(opts.region) : 1;
    const personalDeduction = Math.max(0, Number(opts.personalDeduction) || 15500000);
    const dependentDeduction = Math.max(0, Number(opts.dependentDeduction) || 6200000);

    const insBaseInput = opts.insuranceSalary && Number(opts.insuranceSalary) > 0
      ? Number(opts.insuranceSalary)
      : gross;

    const bhxhBase = Math.min(insBaseInput, DEFAULT_BASE_SALARY_CAP);
    const bhtnBase = Math.min(insBaseInput, REGION_BHTN_CAPS[region]);

    const bhxh = Math.round(bhxhBase * 0.08);
    const bhyt = Math.round(bhxhBase * 0.015);
    const bhtn = Math.round(bhtnBase * 0.01);
    const totalInsurance = bhxh + bhyt + bhtn;

    const incomeBeforeTax = Math.max(0, gross - totalInsurance);
    const totalDeduction = personalDeduction + dependents * dependentDeduction;
    const taxableIncome = Math.max(0, incomeBeforeTax - totalDeduction);
    const taxRes = calculateProgressiveTax(taxableIncome);
    const net = Math.max(0, incomeBeforeTax - taxRes.totalTax);

    return {
      gross: Math.round(gross),
      bhxh: bhxh,
      bhyt: bhyt,
      bhtn: bhtn,
      totalInsurance: totalInsurance,
      incomeBeforeTax: Math.round(incomeBeforeTax),
      totalDeduction: Math.round(totalDeduction),
      taxableIncome: Math.round(taxableIncome),
      pitTax: taxRes.totalTax,
      pitBreakdown: taxRes.breakdown,
      net: Math.round(net)
    };
  }

  /**
   * Credit Card Cashback Net Value & Annual Fee Break-Even Calculator.
   */
  function calculateCashbackNet(opts) {
    const bonusSpendMonthly = Math.max(0, Number(opts.bonusSpendMonthly) || 0);
    const bonusRatePct = Math.max(0, Math.min(50, Number(opts.bonusRatePct) || 0));
    const otherSpendMonthly = Math.max(0, Number(opts.otherSpendMonthly) || 0);
    const otherRatePct = Math.max(0, Math.min(50, Number(opts.otherRatePct) || 0));
    const monthlyCap = Math.max(0, Number(opts.monthlyCap) || 0);
    const annualFee = Math.max(0, Number(opts.annualFee) || 0);

    const rawBonusCashback = bonusSpendMonthly * (bonusRatePct / 100);
    const rawOtherCashback = otherSpendMonthly * (otherRatePct / 100);
    const uncappedMonthly = rawBonusCashback + rawOtherCashback;
    const cappedMonthly = monthlyCap > 0 ? Math.min(uncappedMonthly, monthlyCap) : uncappedMonthly;
    const hitCap = monthlyCap > 0 && uncappedMonthly > monthlyCap;

    const annualCashback = cappedMonthly * 12;
    const netAnnualBenefit = annualCashback - annualFee;
    const totalMonthlySpend = bonusSpendMonthly + otherSpendMonthly;
    const effectiveRatePct = totalMonthlySpend > 0
      ? Number(((cappedMonthly / totalMonthlySpend) * 100).toFixed(2))
      : 0;

    // Monthly spend in bonus category needed to break even on the annual fee
    const breakEvenBonusMonthly = bonusRatePct > 0
      ? Math.round(annualFee / 12 / (bonusRatePct / 100))
      : 0;

    return {
      totalMonthlySpend: Math.round(totalMonthlySpend),
      uncappedMonthly: Math.round(uncappedMonthly),
      monthlyCashback: Math.round(cappedMonthly),
      hitCap: hitCap,
      annualCashback: Math.round(annualCashback),
      annualFee: Math.round(annualFee),
      netAnnualBenefit: Math.round(netAnnualBenefit),
      effectiveRatePct: effectiveRatePct,
      breakEvenBonusMonthly: breakEvenBonusMonthly
    };
  }

  /**
   * "0% Interest" Installment True Cost & Effective Annual Rate (APR) Calculator.
   * Handles upfront conversion fee (% of purchase price) or monthly management fee (% per month).
   */
  function calculateInstallmentTrueCost(opts) {
    const priceVnd = Math.max(0, Number(opts.priceVnd) || 0);
    const months = Math.max(1, Math.min(60, Math.round(Number(opts.months) || 6)));
    const feePct = Math.max(0, Math.min(50, Number(opts.feePct) || 0));
    const feeType = opts.feeType === "monthly" ? "monthly" : "upfront";

    const totalFee = feeType === "monthly"
      ? priceVnd * (feePct / 100) * months
      : priceVnd * (feePct / 100);

    const totalPayable = priceVnd + totalFee;
    const monthlyPayment = totalPayable / months;
    const avgOutstanding = priceVnd * ((months + 1) / (2 * months));
    const approxEffectiveAprPct = (priceVnd > 0 && avgOutstanding > 0)
      ? Number(((totalFee / avgOutstanding) * (12 / months) * 100).toFixed(2))
      : 0;

    return {
      priceVnd: Math.round(priceVnd),
      months: months,
      totalFee: Math.round(totalFee),
      totalPayable: Math.round(totalPayable),
      monthlyPayment: Math.round(monthlyPayment),
      feeSharePct: priceVnd > 0 ? Number(((totalFee / priceVnd) * 100).toFixed(2)) : 0,
      approxEffectiveAprPct: approxEffectiveAprPct
    };
  }

  /**
   * Tet Bonus / 13th-Month Salary PIT & Year-End Settlement Refund Estimator.
   * Bonus is exempt from mandatory social insurance (BHXH/BHYT/BHTN) but aggregated
   * into taxable income in the payout month under the 5-bracket progressive table.
   */
  function calculateTetBonusTax(opts) {
    const grossVnd = Math.max(0, Number(opts.grossVnd) || 0);
    const bonusVnd = Math.max(0, Number(opts.bonusVnd) || 0);
    const dependents = Math.max(0, Math.round(Number(opts.dependents) || 0));
    const region = REGION_BHTN_CAPS[opts.region] ? Number(opts.region) : 1;
    const personalDeduction = Math.max(0, Number(opts.personalDeduction) || 15500000);
    const dependentDeduction = Math.max(0, Number(opts.dependentDeduction) || 6200000);

    const regular = calculateGrossToNet({
      grossVnd: grossVnd,
      dependents: dependents,
      region: region,
      personalDeduction: personalDeduction,
      dependentDeduction: dependentDeduction,
      insuranceSalary: opts.insuranceSalary
    });

    const bonusMonthIncomeBeforeTax = Math.max(0, grossVnd + bonusVnd - regular.totalInsurance);
    const bonusMonthTaxable = Math.max(0, bonusMonthIncomeBeforeTax - regular.totalDeduction);
    const bonusMonthTaxRes = calculateProgressiveTax(bonusMonthTaxable);

    const bonusTaxDelta = Math.max(0, bonusMonthTaxRes.totalTax - regular.pitTax);
    const netBonus = Math.max(0, bonusVnd - bonusTaxDelta);
    const effectiveBonusTaxPct = bonusVnd > 0
      ? Number(((bonusTaxDelta / bonusVnd) * 100).toFixed(2))
      : 0;

    // Full-year settlement comparison (11 regular months + 1 bonus month vs 12-month average)
    const totalWithheldAnnual = regular.pitTax * 11 + bonusMonthTaxRes.totalTax;
    const avgMonthlyIncomeBeforeTax = Math.max(0, ((grossVnd * 12 + bonusVnd) / 12) - regular.totalInsurance);
    const avgMonthlyTaxable = Math.max(0, avgMonthlyIncomeBeforeTax - regular.totalDeduction);
    const annualSettledTax = Math.round(calculateProgressiveTax(avgMonthlyTaxable).totalTax * 12);
    const estimatedAnnualRefund = Math.max(0, totalWithheldAnnual - annualSettledTax);

    return {
      gross: regular.gross,
      bonus: Math.round(bonusVnd),
      totalInsurance: regular.totalInsurance,
      totalDeduction: regular.totalDeduction,
      regularPitTax: regular.pitTax,
      bonusMonthPitTax: bonusMonthTaxRes.totalTax,
      bonusTaxDelta: bonusTaxDelta,
      netBonus: Math.round(netBonus),
      effectiveBonusTaxPct: effectiveBonusTaxPct,
      totalWithheldAnnual: totalWithheldAnnual,
      annualSettledTax: annualSettledTax,
      estimatedAnnualRefund: estimatedAnnualRefund
    };
  }

  /**
   * Annual Personal Income Tax (PIT) Settlement & Refund Estimator (2026 5-bracket law).
   * Uses exact annual brackets (12x monthly brackets under Law 109/2025/QH15)
   * and annual family deductions (186M self + 6.2M * dependentMonths under NQ 110/2025/UBTVQH15).
   */
  function calculateAnnualPitSettlement(opts) {
    const totalAnnualIncome = Math.max(0, Number(opts.totalAnnualIncomeVnd) || 0);
    const totalInsuranceAnnual = Math.max(0, Number(opts.totalInsuranceAnnualVnd) || 0);
    const dependentMonths = Math.max(0, Math.round(Number(opts.dependentMonths) || 0));
    const charityAnnual = Math.max(0, Number(opts.charityAnnualVnd) || 0);
    const taxAlreadyWithheld = Math.max(0, Number(opts.taxAlreadyWithheldVnd) || 0);
    const personalDeductionMonthly = Math.max(0, Number(opts.personalDeduction) || 15500000);
    const dependentDeductionMonthly = Math.max(0, Number(opts.dependentDeduction) || 6200000);

    const personalDeductionAnnual = personalDeductionMonthly * 12;
    const dependentDeductionAnnual = dependentDeductionMonthly * dependentMonths;
    const totalDeductionAnnual = personalDeductionAnnual + dependentDeductionAnnual + charityAnnual;
    const annualTaxableIncome = Math.max(0, totalAnnualIncome - totalInsuranceAnnual - totalDeductionAnnual);

    let remaining = annualTaxableIncome;
    let prevLimit = 0;
    let annualTaxPayable = 0;
    for (let i = 0; i < PIT_BRACKETS.length; i++) {
      const bracket = PIT_BRACKETS[i];
      if (remaining <= 0) break;
      const annualLimit = bracket.limit === Infinity ? Infinity : bracket.limit * 12;
      const width = annualLimit === Infinity ? remaining : annualLimit - prevLimit;
      const chunk = Math.min(remaining, width);
      annualTaxPayable += chunk * bracket.rate;
      remaining -= chunk;
      prevLimit = annualLimit;
    }
    annualTaxPayable = Math.round(annualTaxPayable);

    const balance = annualTaxPayable - Math.round(taxAlreadyWithheld);
    const taxToPayMore = Math.max(0, balance);
    const taxRefund = Math.max(0, -balance);
    const status = taxRefund > 0 ? "refund" : (taxToPayMore > 0 ? "pay_more" : "balanced");
    const effectiveAnnualRatePct = totalAnnualIncome > 0
      ? Number(((annualTaxPayable / totalAnnualIncome) * 100).toFixed(2))
      : 0;

    return {
      totalAnnualIncome: Math.round(totalAnnualIncome),
      totalInsuranceAnnual: Math.round(totalInsuranceAnnual),
      personalDeductionAnnual: Math.round(personalDeductionAnnual),
      dependentDeductionAnnual: Math.round(dependentDeductionAnnual),
      charityAnnual: Math.round(charityAnnual),
      totalDeductionAnnual: Math.round(totalDeductionAnnual),
      annualTaxableIncome: Math.round(annualTaxableIncome),
      annualTaxPayable: annualTaxPayable,
      taxAlreadyWithheld: Math.round(taxAlreadyWithheld),
      taxToPayMore: taxToPayMore,
      taxRefund: taxRefund,
      status: status,
      effectiveAnnualRatePct: effectiveAnnualRatePct
    };
  }

  function formatVnd(amount) {
    return Math.round(Number(amount) || 0).toLocaleString("vi-VN") + " đ";
  }

  return {
    calculateSavings: calculateSavings,
    calculateProgressiveTax: calculateProgressiveTax,
    calculateGrossToNet: calculateGrossToNet,
    calculateCashbackNet: calculateCashbackNet,
    calculateInstallmentTrueCost: calculateInstallmentTrueCost,
    calculateTetBonusTax: calculateTetBonusTax,
    calculateAnnualPitSettlement: calculateAnnualPitSettlement,
    formatVnd: formatVnd
  };
});
