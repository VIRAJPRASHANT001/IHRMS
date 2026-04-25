// backend/src/modules/employees/employees.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const {
  listEmployees,
  createEmployee,
  assignUser,
  employeeCount
} = require("./employees.controller");

// GET /api/employees (any logged-in user can view list in MVP)
router.get("/", auth(["ADMIN", "HR", "EMPLOYEE"]), listEmployees);

// POST /api/employees (HR/Admin only)
router.post("/", auth(["ADMIN", "HR"]), createEmployee);

// POST /api/employees/:id/assign-user (HR/Admin only)
router.post("/:id/assign-user", auth(["ADMIN", "HR"]), assignUser);

// GET /api/employees/count (HR/Admin only)
router.get("/count", auth(["ADMIN", "HR"]), employeeCount);

module.exports = router;
