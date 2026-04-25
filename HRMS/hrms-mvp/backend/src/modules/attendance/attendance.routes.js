// backend/src/modules/attendance/attendance.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const { getToday, recent, punch, summaryToday } = require("./attendance.controller");

// Employee "my attendance" endpoints
router.get("/today", auth(["EMPLOYEE", "HR", "ADMIN"]), getToday);
router.get("/recent", auth(["EMPLOYEE", "HR", "ADMIN"]), recent);
router.post("/punch", auth(["EMPLOYEE", "HR", "ADMIN"]), punch);

// HR/Admin dashboard summary
router.get("/summary/today", auth(["HR", "ADMIN"]), summaryToday);

module.exports = router;
