// backend/src/modules/payroll/payroll.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const {
  generatePayroll,
  myPayroll,
  recentPayroll
} = require("./payroll.controller");

const { downloadPayslip } = require("./payslip.controller");

// HR/Admin generates payroll
router.post("/generate", auth(["HR", "ADMIN"]), generatePayroll);

// Employee views own payroll
router.get("/my", auth(["EMPLOYEE", "HR", "ADMIN"]), myPayroll);

// HR/Admin views recent payroll generated
router.get("/recent", auth(["HR", "ADMIN"]), recentPayroll);

// ✅ Download payslip PDF (Employee can download own; HR/Admin any)
// GET /api/payroll/:id/payslip
router.get("/:id/payslip", auth(["EMPLOYEE", "HR", "ADMIN"]), downloadPayslip);

module.exports = router;
