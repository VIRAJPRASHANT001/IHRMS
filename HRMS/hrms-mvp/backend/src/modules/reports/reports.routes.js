// backend/src/modules/reports/reports.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const {
  attendanceMonthlyCsv,
  leaveMonthlyCsv,
  payrollMonthlyCsv
} = require("./reports.controller");

// HR/Admin only (exports are sensitive)
router.get("/attendance/monthly", auth(["HR", "ADMIN"]), attendanceMonthlyCsv);
router.get("/leave/monthly", auth(["HR", "ADMIN"]), leaveMonthlyCsv);
router.get("/payroll/monthly", auth(["HR", "ADMIN"]), payrollMonthlyCsv);

module.exports = router;
