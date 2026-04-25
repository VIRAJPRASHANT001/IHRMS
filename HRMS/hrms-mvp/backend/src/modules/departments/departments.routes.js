// backend/src/modules/departments/departments.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const { listDepartments, createDepartment } = require("./departments.controller");

// Any logged-in user can view departments
router.get("/", auth(["EMPLOYEE", "HR", "ADMIN"]), listDepartments);

// HR/Admin can create
router.post("/", auth(["HR", "ADMIN"]), createDepartment);

module.exports = router;
