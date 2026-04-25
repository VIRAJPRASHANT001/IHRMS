// backend/src/modules/leave/leave.controller.js

const prisma = require("../../config/db");

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

async function applyLeave(req, res) {
  try {
    const employeeId = req.user.employeeId;
    if (!employeeId) {
      return res.status(400).json({ message: "No employee mapped to this user." });
    }

    const { type, fromDate, toDate, reason } = req.body || {};

    if (!type || !fromDate || !toDate) {
      return res.status(400).json({ message: "type, fromDate, toDate are required" });
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      return res.status(400).json({ message: "Invalid fromDate/toDate" });
    }
    if (to < from) {
      return res.status(400).json({ message: "toDate cannot be before fromDate" });
    }

    const leave = await prisma.leave.create({
      data: {
        employeeId,
        type,
        fromDate: from,
        toDate: to,
        reason: reason ? String(reason) : null
      }
    });

    return res.status(201).json(leave);
  } catch (err) {
    console.error("applyLeave error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function myLeaves(req, res) {
  try {
    const employeeId = req.user.employeeId;
    if (!employeeId) {
      return res.status(400).json({ message: "No employee mapped to this user." });
    }

    const limit = Math.min(Number(req.query.limit) || 20, 100);

    const rows = await prisma.leave.findMany({
      where: { employeeId },
      take: limit,
      orderBy: { id: "desc" }
    });

    return res.json(rows);
  } catch (err) {
    console.error("myLeaves error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function updateLeaveStatus(req, res) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid leave id" });
    }

    const normalized = String(status || "").toUpperCase();
    if (!["APPROVED", "REJECTED"].includes(normalized)) {
      return res.status(400).json({ message: "status must be APPROVED or REJECTED" });
    }

    const updated = await prisma.leave.update({
      where: { id },
      data: { status: normalized }
    });

    return res.json(updated);
  } catch (err) {
    // not found
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Leave not found" });
    }
    console.error("updateLeaveStatus error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function onLeaveToday(req, res) {
  try {
    // Count employees who have APPROVED leave covering today
    const today = startOfToday();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // "today in range": fromDate <= today AND toDate >= today
    const count = await prisma.leave.count({
      where: {
        status: "APPROVED",
        fromDate: { lte: today },
        toDate: { gte: today }
      }
    });

    return res.json({ onLeave: count });
  } catch (err) {
    console.error("onLeaveToday error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  applyLeave,
  myLeaves,
  updateLeaveStatus,
  onLeaveToday
};
