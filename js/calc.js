// Canadian mortgage stress test: qualifying rate, GDS and TDS ratios, and the largest mortgage you can carry.
// Pure math, no DOM: unit-tested in Node. Rates are percents (4.39 = 4.39%) to match the form.
import { periodicRate, pmt, pv as annuityPv } from './fin.js';

/**
 * Government figures for 2026. Edit here when the rules change; every function takes its own rates object.
 * stressBuffer and stressFloor set the qualifying rate: the greater of contract rate + buffer and the floor.
 * gdsLimit and tdsLimit are shares of gross income. condoShare is the share of condo fees counted as housing cost.
 */
export const RATES = {
  asOf: 2026,
  stressBuffer: 2,
  stressFloor: 5.25,
  gdsLimit: 0.39,
  tdsLimit: 0.44,
  condoShare: 0.5,
};

/** Qualifying rate in percent: contract + buffer, but never below the floor. */
export function qualifyingRate(contractPct, rates = RATES) {
  return Math.max(contractPct + rates.stressBuffer, rates.stressFloor);
}

/** Monthly principal and interest. Canadian fixed rates compound semi-annually, so the rate is periodicRate(r, 2, 12). */
export function monthlyPayment(loan, ratePct, amortYears) {
  return pmt(periodicRate(ratePct / 100, 2, 12), amortYears * 12, loan);
}

/** Largest loan whose monthly principal and interest equals maxPI at ratePct. */
export function maxLoan(maxPI, ratePct, amortYears) {
  return Math.max(0, annuityPv(periodicRate(ratePct / 100, 2, 12), amortYears * 12, maxPI));
}

/**
 * @param {{income:number, debts:number, tax:number, heat:number, condo:number, loan:number, rate:number, amortYears:number}} inp
 *   income is annual gross; tax is annual property tax; debts, heat and condo are monthly; rate is percent.
 */
export function analyze(inp = {}, rates = RATES) {
  const n = (v) => Math.max(0, Number(v) || 0);
  const income = n(inp.income) / 12;
  const debts = n(inp.debts);
  const other = n(inp.tax) / 12 + n(inp.heat) + n(inp.condo) * rates.condoShare; // housing costs besides P&I
  const loan = n(inp.loan);
  const amort = Math.max(1, Math.round(n(inp.amortYears) || 25));
  const contract = n(inp.rate);
  const qual = qualifyingRate(contract, rates);

  const piQual = monthlyPayment(loan, qual, amort);
  const gds = income > 0 ? (piQual + other) / income : Infinity;
  const tds = income > 0 ? (piQual + other + debts) / income : Infinity;

  // Room left for principal and interest under each limit, then turned into a loan at the qualifying rate.
  const roomGDS = Math.max(0, income * rates.gdsLimit - other);
  const roomTDS = Math.max(0, income * rates.tdsLimit - other - debts);
  const maxByGDS = maxLoan(roomGDS, qual, amort);
  const maxByTDS = maxLoan(roomTDS, qual, amort);

  return {
    qualRate: qual,
    gds,
    tds,
    passes: gds <= rates.gdsLimit && tds <= rates.tdsLimit,
    maxByGDS,
    maxByTDS,
    maxMortgage: Math.min(maxByGDS, maxByTDS),
    paymentContract: monthlyPayment(loan, contract, amort),
    paymentQual: piQual,
  };
}
