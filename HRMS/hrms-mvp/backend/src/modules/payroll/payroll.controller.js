// backend/src/modules/payroll/payroll.controller.js

const prisma = require("../../config/db");
const { calculatePayroll } = require("./payroll.utils");

function normalizeMonth(month) {
  // Expect "YYYY-MM"
  if (!month || typeof month !== "string") return null;
  const m = month.trim();
  if (!/^\d{4}-\d{2}$/.test(m)) return null;
  return m;
}

async function generatePayroll(req, res) {
  try {
    const { employeeId, month } = req.body || {};

    const empId = Number(employeeId);
    if (Number.isNaN(empId)) {
      return res.status(400).json({ message: "employeeId must be a number" });
    }

    const normMonth = normalizeMonth(month);
    if (!normMonth) {
      return res.status(400).json({ message: "month must be in YYYY-MM format" });
    }

    const emp = await prisma.employee.findUnique({
      where: { id: empId },
      select: { id: true, salary: true }
    });

    if (!emp) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const calc = calculatePayroll(emp.salary);

    // Upsert: if exists for month, update; else create
    const payroll = await prisma.payroll.upsert({
      where: {
        employeeId_month: {
          employeeId: emp.id,
          month: normMonth
        }
      },
      update: {
        ...calc
      },
      create: {
        employeeId: emp.id,
        month: normMonth,
        ...calc
      }
    });

    return res.status(201).json(payroll);
  } catch (err) {
    console.error("generatePayroll error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function myPayroll(req, res) {
  try {
    const employeeId = req.user.employeeId;
    if (!employeeId) {
      return res.status(400).json({ message: "No employee mapped to this user." });
    }

    const limit = Math.min(Number(req.query.limit) || 12, 60);

    const rows = await prisma.payroll.findMany({
      where: { employeeId },
      take: limit,
      orderBy: { month: "desc" }
    });

    return res.json(rows);
  } catch (err) {
    console.error("myPayroll error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function recentPayroll(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);

    const rows = await prisma.payroll.findMany({
      take: limit,
      orderBy: { id: "desc" }
    });

    return res.json(rows);
  } catch (err) {
    console.error("recentPayroll error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  generatePayroll,
  myPayroll,
  recentPayroll
};
