// backend/src/modules/payroll/payroll.utils.js

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

/**
 * MVP India-ready payroll logic:
 * - Basic = 50% of gross
 * - HRA   = 20% of gross
 * - PF    = 12% of Basic (simple)
 * - ESI   = 0.75% of gross if gross <= 21000
 */
function calculatePayroll(grossSalary) {
  const gross = Number(grossSalary);
  if (Number.isNaN(gross) || gross < 0) {
    throw new Error("Invalid salary");
  }

  const basic = gross * 0.5;
  const hra = gross * 0.2;

  const pf = basic * 0.12;
  const esi = gross <= 21000 ? gross * 0.0075 : 0;

  const deductions = pf + esi;
  const netPay = gross - deductions;

  return {
    basic: round2(basic),
    hra: round2(hra),
    pf: round2(pf),
    esi: round2(esi),
    deductions: round2(deductions),
    netPay: round2(netPay)
  };
}

module.exports = { calculatePayroll };
