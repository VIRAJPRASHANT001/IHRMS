// backend/src/modules/departments/departments.controller.js

const prisma = require("../../config/db");

async function listDepartments(req, res) {
  try {
    const rows = await prisma.department.findMany({
      orderBy: { id: "asc" },
      select: { id: true, name: true }
    });
    return res.json(rows);
  } catch (err) {
    console.error("listDepartments error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function createDepartment(req, res) {
  try {
    const { name } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Department name is required" });
    }

    const dep = await prisma.department.create({
      data: { name: String(name).trim() },
      select: { id: true, name: true }
    });

    return res.status(201).json(dep);
  } catch (err) {
    console.error("createDepartment error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = { listDepartments, createDepartment };
