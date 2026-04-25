// backend/src/modules/attendance/attendance.controller.js

const prisma = require("../../config/db");

// Helper: get start-of-day (00:00) for today
function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getToday(req, res) {
  try {
    const employeeId = req.user.employeeId;

    if (!employeeId) {
      return res.status(400).json({ message: "No employee mapped to this user." });
    }

    const today = startOfToday();

    const row = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    // If no record yet, return empty structure (frontend-friendly)
    return res.json(
      row || {
        date: today,
        inTime: null,
        outTime: null,
        status: "-"
      }
    );
  } catch (err) {
    console.error("getToday error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function recent(req, res) {
  try {
    const employeeId = req.user.employeeId;
    if (!employeeId) {
      return res.status(400).json({ message: "No employee mapped to this user." });
    }

    const limit = Math.min(Number(req.query.limit) || 10, 60);

    const rows = await prisma.attendance.findMany({
      where: { employeeId },
      take: limit,
      orderBy: { date: "desc" },
      select: {
        id: true,
        date: true,
        inTime: true,
        outTime: true,
        status: true
      }
    });

    return res.json(rows);
  } catch (err) {
    console.error("recent attendance error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function punch(req, res) {
  try {
    const employeeId = req.user.employeeId;
    if (!employeeId) {
      return res.status(400).json({ message: "No employee mapped to this user." });
    }

    const today = startOfToday();

    const existing = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    });

    // Punch In (first time)
    if (!existing) {
      const created = await prisma.attendance.create({
        data: {
          employeeId,
          date: today,
          inTime: new Date(),
          status: "P"
        },
        select: {
          id: true,
          date: true,
          inTime: true,
          outTime: true,
          status: true
        }
      });
      return res.json(created);
    }

    // Punch Out (if already punched in)
    if (existing.inTime && !existing.outTime) {
      const updated = await prisma.attendance.update({
        where: { id: existing.id },
        data: { outTime: new Date() },
        select: {
          id: true,
          date: true,
          inTime: true,
          outTime: true,
          status: true
        }
      });
      return res.json(updated);
    }

    // Already punched out
    return res.status(400).json({ message: "You have already punched out for today." });
  } catch (err) {
    console.error("punch error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * HR/Admin dashboard metric:
 * How many employees are present today?
 * MVP definition: attendance record exists for today AND status = "P"
 */
async function summaryToday(req, res) {
  try {
    const today = startOfToday();

    const present = await prisma.attendance.count({
      where: {
        date: today,
        status: "P",
        inTime: { not: null }
      }
    });

    return res.json({ present });
  } catch (err) {
    console.error("summaryToday error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  getToday,
  recent,
  punch,
  summaryToday
};
