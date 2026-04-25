// backend/src/modules/reports/reports.controller.js

const prisma = require("../../config/db");
const { toCsv } = require("../../utils/csv");

function parseMonth(month) {
  // "YYYY-MM"
  if (!month || typeof month !== "string") return null;
  const m = month.trim();
  if (!/^\d{4}-\d{2}$/.test(m)) return null;
  return m;
}

function monthRange(month) {
  const [y, m] = month.split("-").map(Number);
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 1); // next month
  return { start, end };
}

async function attendanceMonthlyCsv(req, res) {
  try {
    const month = parseMonth(req.query.month);
    if (!month) return res.status(400).json({ message: "month must be YYYY-MM" });

    const { start, end } = monthRange(month);

    const rows = await prisma.attendance.findMany({
      where: { date: { gte: start, lt: end } },
      include: {
        employee: { include: { department: true } }
      },
      orderBy: [{ date: "asc" }, { employeeId: "asc" }]
    });

    const flat = rows.map((a) => ({
      empCode: a.employee.empCode,
      name: a.employee.name,
      department: a.employee.department?.name || "",
      date: a.date.toISOString().slice(0, 10),
      inTime: a.inTime ? a.inTime.toISOString() : "",
      outTime: a.outTime ? a.outTime.toISOString() : "",
      status: a.status || ""
    }));

    const headers = ["empCode", "name", "department", "date", "inTime", "outTime", "status"];
    const csv = toCsv(headers, flat);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="attendance_${month}.csv"`);
    return res.send(csv);
  } catch (err) {
    console.error("attendanceMonthlyCsv error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function leaveMonthlyCsv(req, res) {
  try {
    const month = parseMonth(req.query.month);
    if (!month) return res.status(400).json({ message: "month must be YYYY-MM" });

    const { start, end } = monthRange(month);

    const rows = await prisma.leave.findMany({
      where: {
        // leaves that overlap the month:
        fromDate: { lt: end },
        toDate: { gte: start }
      },
      include: {
        employee: { include: { department: true } }
      },
      orderBy: [{ id: "asc" }]
    });

    const flat = rows.map((l) => ({
      empCode: l.employee.empCode,
      name: l.employee.name,
      department: l.employee.department?.name || "",
      type: l.type,
      fromDate: l.fromDate.toISOString().slice(0, 10),
      toDate: l.toDate.toISOString().slice(0, 10),
      status: l.status,
      reason: l.reason || ""
    }));

    const headers = ["empCode", "name", "department", "type", "fromDate", "toDate", "status", "reason"];
    const csv = toCsv(headers, flat);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="leave_${month}.csv"`);
    return res.send(csv);
  } catch (err) {
    console.error("leaveMonthlyCsv error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function payrollMonthlyCsv(req, res) {
  try {
    const month = parseMonth(req.query.month);
    if (!month) return res.status(400).json({ message: "month must be YYYY-MM" });

    const rows = await prisma.payroll.findMany({
      where: { month },
      include: {
        employee: { include: { department: true } }
      },
      orderBy: [{ employeeId: "asc" }]
    });

    const flat = rows.map((p) => ({
      empCode: p.employee.empCode,
      name: p.employee.name,
      department: p.employee.department?.name || "",
      month: p.month,
      basic: p.basic,
      hra: p.hra,
      pf: p.pf,
      esi: p.esi,
      deductions: p.deductions,
      netPay: p.netPay
    }));

    const headers = ["empCode", "name", "department", "month", "basic", "hra", "pf", "esi", "deductions", "netPay"];
    const csv = toCsv(headers, flat);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="payroll_${month}.csv"`);
    return res.send(csv);
  } catch (err) {
    console.error("payrollMonthlyCsv error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  attendanceMonthlyCsv,
  leaveMonthlyCsv,
  payrollMonthlyCsv
};
