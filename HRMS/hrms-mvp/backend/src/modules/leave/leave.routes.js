// backend/src/modules/leave/leave.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const {
  applyLeave,
  myLeaves,
  updateLeaveStatus,
  onLeaveToday
} = require("./leave.controller");

// Employee endpoints
router.post("/", auth(["EMPLOYEE", "HR", "ADMIN"]), applyLeave);
router.get("/my", auth(["EMPLOYEE", "HR", "ADMIN"]), myLeaves);

// HR/Admin endpoints
router.put("/:id", auth(["HR", "ADMIN"]), updateLeaveStatus);
router.get("/today", auth(["HR", "ADMIN"]), onLeaveToday);

module.exports = router;
