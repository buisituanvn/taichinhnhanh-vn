/**
 * calculator.js — Pure financial calculation formulas (browser & Node.js compatible).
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
  const DEFAULT_BASE_SALARY_CAP = 46800000; // 20 x 2,340,000 VND
  const REGION_BHTN_CAPS = {
    1: 99200000, // 20 x 4,960,000 VND
    2: 88200000, // 20 x 4,410,000 VND
    3: 77200000, // 20 x 3,860,000 VND
    4: 69000000  // 20 x 3,450,000 VND
  };

  // Standard 7-bracket progressive personal income tax table (monthly taxable income in VND)
  const PIT_BRACKETS = [
    { limit: 5000000, rate: 0.05 },
    { limit: 10000000, rate: 0.10 },
    { limit: 18000000, rate: 0.15 },
    { limit: 32000000, rate: 0.20 },
    { limit: 52000000, rate: 0.25 },
    { limit: 80000000, rate: 0.30 },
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
        // Each deposit earns simple interest for its remaining duration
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
    const personalDeduction = Math.max(0, Number(opts.personalDeduction) || 11000000);
    const dependentDeduction = Math.max(0, Number(opts.dependentDeduction) || 4400000);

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

  function formatVnd(amount) {
    return Math.round(Number(amount) || 0).toLocaleString("vi-VN") + " đ";
  }

  return {
    calculateSavings: calculateSavings,
    calculateProgressiveTax: calculateProgressiveTax,
    calculateGrossToNet: calculateGrossToNet,
    formatVnd: formatVnd
  };
});
