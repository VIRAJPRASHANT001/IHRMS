// backend/src/routes.js

const express = require("express");
const router = express.Router();

const authRoutes = require("./modules/auth/auth.routes");
const employeeRoutes = require("./modules/employees/employees.routes");
const attendanceRoutes = require("./modules/attendance/attendance.routes");
const leaveRoutes = require("./modules/leave/leave.routes");
const payrollRoutes = require("./modules/payroll/payroll.routes");
const departmentRoutes = require("./modules/departments/departments.routes");
const reportsRoutes = require("./modules/reports/reports.routes");
const documentsRoutes = require("./modules/documents/documents.routes");



/* ===============================
   ROUTE GROUPS
================================ */
router.use("/auth", authRoutes);
router.use("/employees", employeeRoutes);
router.use("/attendance", attendanceRoutes);
router.use("/leave", leaveRoutes);
router.use("/payroll", payrollRoutes);
router.use("/departments", departmentRoutes);
router.use("/reports", reportsRoutes);
router.use("/documents", documentsRoutes);



router.get("/", (req, res) => {
  res.json({ status: "OK", message: "HRMS API routes working ✅" });
});

module.exports = router;
