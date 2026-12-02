import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATES, qualifyingRate, monthlyPayment, analyze } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Spec: a 4.0% contract rate qualifies at 4.0 + 2 = 6.0. The 5.25 floor does not bind.
test('spec: 4.0% contract qualifies at 6.0%', () => {
  near(qualifyingRate(4.0), 6.0, 1e-9);
});

// Spec: 2.5% + 2 = 4.5, which is below the 5.25 floor, so the floor applies.
test('spec: 2.5% contract qualifies at the 5.25% floor', () => {
  near(qualifyingRate(2.5), 5.25, 1e-9);
});

test('rates object is the one place the figures live', () => {
  assert.equal(RATES.asOf, 2026);
  assert.equal(RATES.gdsLimit, 0.39);
  assert.equal(RATES.tdsLimit, 0.44);
});

// Zero-rate test rates make the payment exact: 300,000 over 300 months = 1,000 a month.
const ZERO = { ...RATES, stressBuffer: 0, stressFloor: 0 };

// Income 120,000 a year = 10,000 a month. Tax 3,600 a year = 300 a month. Heat 100. P&I 1,000.
// Housing = 1,000 + 300 + 100 = 1,400. GDS = 1,400 / 10,000 = 14%.
// TDS adds 500 of debts: 1,900 / 10,000 = 19%.
test('GDS and TDS by hand: 14% and 19% of gross income', () => {
  const r = analyze({ income: 120000, debts: 500, tax: 3600, heat: 100, condo: 0, loan: 300000, rate: 0, amortYears: 25 }, ZERO);
  near(r.paymentQual, 1000, 1e-9);
  near(r.gds, 0.14, 1e-9);
  near(r.tds, 0.19, 1e-9);
  assert.equal(r.passes, true);
});

// Same income and costs, debts 800: GDS room = 10,000 x 39% - 400 = 3,500 a month.
// TDS room = 10,000 x 44% - 400 - 800 = 3,200 a month. TDS binds at 3,200 x 300 months = 960,000.
test('max mortgage: the TDS limit binds when debts are high', () => {
  const r = analyze({ income: 120000, debts: 800, tax: 3600, heat: 100, condo: 0, loan: 300000, rate: 0, amortYears: 25 }, ZERO);
  near(r.maxByGDS, 1050000, 1e-6);
  near(r.maxByTDS, 960000, 1e-6);
  near(r.maxMortgage, 960000, 1e-6);
  near(r.tds, 0.22, 1e-9); // (1,000 P&I + 300 tax + 100 heat + 800 debts) / 10,000
  assert.equal(r.passes, true);
});

// Edge: an empty form gives zeros and no NaN, and no income means the ratios are Infinity, not NaN.
test('empty form: zero loan, zero max, ratios are not NaN', () => {
  const r = analyze({});
  assert.equal(r.maxMortgage, 0);
  assert.equal(r.paymentContract, 0);
  assert.equal(r.gds, Infinity);
  assert.ok(!Number.isNaN(r.tds));
});

// Default: 494,910 at 4.39% over 25 years. The qualifying rate is 4.39 + 2 = 6.39%.
// Hand: semi-annual 6.39% gives monthly i = 1.03195^(1/6) - 1 = 0.00525546. F = 1.03195^50 = 4.81873.
// Payment = 494,910 x i x F / (F - 1) = 494,910 x 0.00663169 = 3,282.09 a month.
test('default contract 4.39% stress-tests at 6.39%, with P&I of 3,282.09 a month', () => {
  near(qualifyingRate(4.39), 6.39, 1e-9);
  const pay = monthlyPayment(494910, 6.39, 25);
  near(pay, 3282.09, 0.5);
  assert.ok(pay > monthlyPayment(494910, 4.39, 25));
});
