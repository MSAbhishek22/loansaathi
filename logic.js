'use strict';
/* LoanSaathi logic — illustrative maths only.
   Model: simple interest during moratorium, capitalised when EMIs start.
   EMI on capitalised principal, reducing balance. Optional monthly
   prepayment keeps EMI unchanged and shortens the loan. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LoanSaathiLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(+v) ? +v : lo));
  const round2 = v => Math.round(v * 100) / 100;

  function emiFor(principal, annualRatePct, months) {
    if (principal <= 0 || months <= 0) return 0;
    const r = annualRatePct / 1200;
    if (r === 0) return principal / months;
    const f = Math.pow(1 + r, months);
    return principal * r * f / (f - 1);
  }

  function amortise(principal, annualRatePct, months, emi, extraMonthly) {
    const r = annualRatePct / 1200;
    let balance = principal, interest = 0, paid = 0, month = 0;
    const yearly = [];
    let yPrincipal = 0, yInterest = 0, yPaid = 0;
    while (balance > 0.005 && month < months + 600) {
      month++;
      const i = balance * r;
      let due = balance + i;
      let pay = Math.min(emi + extraMonthly, due);
      // Final scheduled month without prepayment: clear rounding residue.
      if (extraMonthly === 0 && month === months) pay = due;
      const p = pay - i;
      balance = Math.max(0, balance - p);
      interest += i; paid += pay;
      yPrincipal += p; yInterest += i; yPaid += pay;
      if (month % 12 === 0 || balance === 0) {
        yearly.push({
          year: Math.ceil(month / 12),
          months: month % 12 === 0 ? 12 : month % 12,
          principalPaid: round2(yPrincipal),
          interestPaid: round2(yInterest),
          paid: round2(yPaid),
          balance: round2(balance)
        });
        yPrincipal = yInterest = yPaid = 0;
      }
      if (extraMonthly === 0 && month >= months) break;
    }
    return { monthsUsed: month, interest: round2(interest), paid: round2(paid), yearly };
  }

  function verdictFor(emi, extraMonthly, salary, totalInterest, amount) {
    const outflow = emi + extraMonthly;
    if (!salary || salary <= 0) return {
      level: 'unknown', label: 'Salary daalo, phir verdict milega',
      ratioPct: null, outflow: round2(outflow),
      reasons: ['Expected starting salary ke bina safety ka andaaza nahi lag sakta.',
        'Salary woh rakho jo haath me aaye (take-home), CTC nahi.']
    };
    const emiRatio = emi / salary * 100;
    const ratio = emiRatio; // verdict judges EMI alone; prepayment is optional
    let level, label;
    if (ratio <= 20) { level = 'safer'; label = 'Aaramdayak — safer zone'; }
    else if (ratio <= 35) { level = 'tight'; label = 'Chal sakta hai — thoda tight'; }
    else if (ratio <= 50) { level = 'risky'; label = 'Bhaari padega — risky zone'; }
    else { level = 'heavy'; label = 'Bahut bhaari — dobara socho'; }
    const reasons = [
      `EMI har mahine ₹${Math.round(emi).toLocaleString('en-IN')} hai — salary ka ${ratio.toFixed(1)}%.`,
      extraMonthly > 0
        ? `Isme EMI salary ka ${emiRatio.toFixed(1)}% hai, baaki tumhari extra prepayment hai jo kabhi bhi rok sakte ho.`
        : `Sirf EMI hi salary ka ${emiRatio.toFixed(1)}% hai; rent, khana aur travel isi salary se niklega.`,
      ratio <= 20 ? '20% ke neeche aam taur par saans lene ki jagah bachi rehti hai.'
        : ratio <= 35 ? '20–35% me budget tight hota hai, par salary badhne par bojh halka hota jata hai.'
        : '35% se upar ek jhatka (job gap, rent hike) EMI ko mushkil bana sakta hai — chhota loan, lambi tenure ya zyada scholarship socho.',
      amount > 0 ? `Kul byaaj loan ka ${(totalInterest / amount * 100).toFixed(0)}% ban raha hai — yehi asli keemat hai.` : ''
    ].filter(Boolean);
    return { level, label, ratioPct: round2(ratio), emiRatioPct: round2(emiRatio), outflow: round2(outflow), reasons };
  }

  function calculate(input = {}) {
    const amount = clamp(input.amount ?? 1200000, 0, 20000000);
    const rate = clamp(input.rate ?? 10.5, 0, 30);
    const tenureYears = clamp(input.tenureYears ?? 7, 1, 20);
    const tenureMonths = Math.round(tenureYears * 12);
    const moratoriumMonths = Math.round(clamp(input.moratoriumMonths ?? 24, 0, 84));
    const salary = clamp(input.salary ?? 60000, 0, 5000000);
    const prepayment = clamp(input.prepayment ?? 0, 0, 1000000);

    const moratoriumInterest = round2(amount * rate / 100 * moratoriumMonths / 12);
    const capitalised = round2(amount + moratoriumInterest);
    const emi = round2(emiFor(capitalised, rate, tenureMonths));
    const base = amortise(capitalised, rate, tenureMonths, emi, 0);
    const withPre = prepayment > 0
      ? amortise(capitalised, rate, tenureMonths, emi, prepayment) : base;
    const repaymentInterest = withPre.interest;
    const totalInterest = round2(moratoriumInterest + repaymentInterest);
    const trueTotalCost = round2(amount + totalInterest);
    const prepaymentSaving = round2(base.interest - withPre.interest);
    const monthsSaved = base.monthsUsed - withPre.monthsUsed;

    return {
      inputs: { amount, rate, tenureYears, tenureMonths, moratoriumMonths, salary, prepayment },
      moratoriumInterest, capitalised, emi,
      repaymentInterest, totalInterest, trueTotalCost,
      totalPaid: trueTotalCost,
      monthsUsed: withPre.monthsUsed, monthsSaved, prepaymentSaving,
      yearly: withPre.yearly,
      verdict: verdictFor(emi, prepayment, salary, totalInterest, amount)
    };
  }
  return { calculate, emiFor, verdictFor };
});
