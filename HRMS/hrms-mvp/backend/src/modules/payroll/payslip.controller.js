// backend/src/modules/payroll/payslip.controller.js

const PDFDocument = require("pdfkit");
const prisma = require("../../config/db");

function moneyINR(n) {
  const num = Number(n || 0);
  return num.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  });
}

function monthLabel(yyyyMm) {
  // "2026-01" -> "Jan 2026"
  if (!yyyyMm || typeof yyyyMm !== "string") return yyyyMm;
  const [y, m] = yyyyMm.split("-");
  const map = {
    "01": "Jan", "02": "Feb", "03": "Mar", "04": "Apr",
    "05": "May", "06": "Jun", "07": "Jul", "08": "Aug",
    "09": "Sep", "10": "Oct", "11": "Nov", "12": "Dec"
  };
  return `${map[m] || m} ${y}`;
}

function requireAccess(req, payrollEmployeeId) {
  const role = req.user.role;
  const myEmpId = req.user.employeeId;

  // HR/Admin can download any
  if (role === "HR" || role === "ADMIN") return true;

  // Employee can download only their own
  return myEmpId && myEmpId === payrollEmployeeId;
}

async function downloadPayslip(req, res) {
  try {
    const payrollId = Number(req.params.id);
    if (Number.isNaN(payrollId)) {
      return res.status(400).json({ message: "Invalid payroll id" });
    }

    const payroll = await prisma.payroll.findUnique({
      where: { id: payrollId },
      include: {
        employee: {
          include: {
            department: true,
            user: { select: { email: true } }
          }
        }
      }
    });

    if (!payroll) return res.status(404).json({ message: "Payroll not found" });

    if (!requireAccess(req, payroll.employeeId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const companyName = process.env.COMPANY_NAME || "Your Company";
    const companyAddress = process.env.COMPANY_ADDRESS || "Address line 1, City";
    const monthText = monthLabel(payroll.month);

    // Set PDF headers
    const fileName = `Payslip_${payroll.employee.empCode}_${payroll.month}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

    const doc = new PDFDocument({ size: "A4", margin: 40 });
    doc.pipe(res);

    // ===== Header =====
    doc.fontSize(16).text(companyName, { align: "center" });
    doc.fontSize(10).text(companyAddress, { align: "center" });
    doc.moveDown(1);
    doc.fontSize(14).text(`PAYSLIP - ${monthText}`, { align: "center" });

    doc.moveDown(1);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(1);

    // ===== Employee Details =====
    const e = payroll.employee;
    const leftX = 40;
    const rightX = 310;
    const startY = doc.y;

    doc.fontSize(10).text(`Employee Name: ${e.name}`, leftX, startY);
    doc.text(`Employee Code: ${e.empCode}`, leftX, startY + 14);
    doc.text(`Designation: ${e.designation}`, leftX, startY + 28);
    doc.text(`Department: ${e.department?.name || "-"}`, leftX, startY + 42);

    doc.text(`Email: ${e.user?.email || "-"}`, rightX, startY);
    doc.text(`Status: ${e.status || "-"}`, rightX, startY + 14);
    doc.text(`Payroll Month: ${payroll.month}`, rightX, startY + 28);

    doc.moveDown(4);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(1);

    // ===== Salary Table =====
    doc.fontSize(12).text("Earnings & Deductions", { underline: true });
    doc.moveDown(0.5);

    const tableY = doc.y;
    const col1 = 40;
    const col2 = 260;
    const col3 = 310;
    const col4 = 555;

    doc.fontSize(10).text("EARNINGS", col1, tableY);
    doc.text("AMOUNT", col2, tableY, { width: 80, align: "right" });

    doc.text("DEDUCTIONS", col3, tableY);
    doc.text("AMOUNT", col4 - 80, tableY, { width: 80, align: "right" });

    doc.moveDown(1);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.7);

    const rows = [
      { earn: "Basic", earnAmt: payroll.basic, ded: "PF", dedAmt: payroll.pf },
      { earn: "HRA", earnAmt: payroll.hra, ded: "ESI", dedAmt: payroll.esi }
    ];

    let y = doc.y;
    rows.forEach((r) => {
      doc.fontSize(10).text(r.earn, col1, y);
      doc.text(moneyINR(r.earnAmt), col2, y, { width: 80, align: "right" });

      doc.text(r.ded, col3, y);
      doc.text(moneyINR(r.dedAmt), col4 - 80, y, { width: 80, align: "right" });

      y += 18;
    });

    doc.moveDown(2);
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.8);

    // Totals
    doc.fontSize(11).text("Total Deductions", col3, doc.y);
    doc.text(moneyINR(payroll.deductions), col4 - 120, doc.y, { width: 120, align: "right" });

    doc.moveDown(0.8);
    doc.fontSize(12).text("Net Pay", col3, doc.y);
    doc.fontSize(12).text(moneyINR(payroll.netPay), col4 - 140, doc.y, { width: 140, align: "right" });

    doc.moveDown(2);
    doc.fontSize(9).fillColor("#555").text(
      "This is a system-generated payslip and does not require signature.",
      { align: "center" }
    );

    doc.end();
  } catch (err) {
    console.error("downloadPayslip error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = { downloadPayslip };
