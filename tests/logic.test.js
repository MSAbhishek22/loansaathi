'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculate, emiFor } = require('../logic.js');

test('known EMI: 10L at 10% for 10y ≈ 13215', () => {
  assert.ok(Math.abs(emiFor(1000000, 10, 120) - 13215) < 2);
});
test('zero rate splits principal evenly', () => {
  assert.equal(emiFor(120000, 0, 12), 10000);
  const r = calculate({ amount: 120000, rate: 0, tenureYears: 1, moratoriumMonths: 0, salary: 50000 });
  assert.equal(r.totalInterest, 0); assert.equal(r.trueTotalCost, 120000);
});
test('moratorium simple interest is capitalised', () => {
  const r = calculate({ amount: 2000000, rate: 10.5, tenureYears: 10, moratoriumMonths: 30, salary: 80000 });
  assert.equal(r.moratoriumInterest, 525000);
  assert.equal(r.capitalised, 2525000);
  assert.ok(Math.abs(r.emi - 34071) < 3, String(r.emi));
});
test('true total = amount + total interest; yearly ends at zero', () => {
  const r = calculate({ amount: 1200000, rate: 10.5, tenureYears: 7, moratoriumMonths: 24, salary: 60000, prepayment: 5000 });
  assert.ok(Math.abs(r.trueTotalCost - (1200000 + r.totalInterest)) < 0.02);
  assert.equal(r.yearly.at(-1).balance, 0);
  const paidSum = r.yearly.reduce((s, y) => s + y.paid, 0);
  assert.ok(Math.abs(paidSum - (r.capitalised + r.repaymentInterest)) < 1);
});
test('prepayment saves interest and months, EMI unchanged', () => {
  const a = calculate({ amount: 1200000, rate: 11, tenureYears: 7, moratoriumMonths: 12, salary: 70000 });
  const b = calculate({ amount: 1200000, rate: 11, tenureYears: 7, moratoriumMonths: 12, salary: 70000, prepayment: 8000 });
  assert.equal(a.emi, b.emi);
  assert.ok(b.prepaymentSaving > 0 && b.monthsSaved > 0 && b.totalInterest < a.totalInterest);
});
test('verdict bands by salary share', () => {
  const base = { amount: 600000, rate: 10, tenureYears: 10, moratoriumMonths: 0 };
  assert.equal(calculate({ ...base, salary: 100000 }).verdict.level, 'safer');
  assert.equal(calculate({ ...base, salary: 30000 }).verdict.level, 'tight');
  assert.equal(calculate({ ...base, salary: 15000 }).verdict.level, 'heavy');
  assert.equal(calculate({ ...base, salary: 0 }).verdict.level, 'unknown');
  assert.ok(calculate({ ...base, salary: 30000 }).verdict.reasons.length >= 3);
});
test('inputs are clamped, never NaN', () => {
  const r = calculate({ amount: -5, rate: 999, tenureYears: 0, moratoriumMonths: -3, salary: NaN, prepayment: -1 });
  assert.ok(Number.isFinite(r.emi) && Number.isFinite(r.trueTotalCost));
  assert.equal(r.inputs.amount, 0);
});
