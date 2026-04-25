// backend/src/modules/employees/employees.controller.js

const prisma = require("../../config/db");
const bcrypt = require("bcryptjs");

async function listEmployees(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);

    const employees = await prisma.employee.findMany({
      take: limit,
      orderBy: { id: "desc" },
      select: {
        id: true,
        empCode: true,
        name: true,
        designation: true,
        departmentId: true,
        doj: true,
        salary: true,
        status: true,
        userId: true,
        createdAt: true
      }
    });

    res.json(employees);
  } catch (err) {
    console.error("listEmployees error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * ✅ Create Employee
 * Optionally also creates a linked User if `email` + `password` provided.
 *
 * Payload (required):
 *  empCode, name, designation, departmentId, doj, salary
 *
 * Optional:
 *  email, password  -> creates User role=EMPLOYEE and links to Employee.userId
 */
async function createEmployee(req, res) {
  try {
    const {
      empCode,
      name,
      designation,
      departmentId,
      doj,
      salary,
      email,
      password
    } = req.body || {};

    if (!empCode || !name || !designation || !departmentId || !doj || salary === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const depId = Number(departmentId);
    const sal = Number(salary);

    if (Number.isNaN(depId)) return res.status(400).json({ message: "departmentId must be a number" });
    if (Number.isNaN(sal)) return res.status(400).json({ message: "salary must be a number" });

    const dept = await prisma.department.findUnique({ where: { id: depId } });
    if (!dept) {
      return res.status(400).json({
        message: `Department not found (id=${depId}). Create a department first.`
      });
    }

    // If email+password provided -> create user + link
    let createdUser = null;
    if (email && password) {
      const hashed = bcrypt.hashSync(String(password), 10);

      createdUser = await prisma.user.create({
        data: {
          email: String(email).trim().toLowerCase(),
          password: hashed,
          role: "EMPLOYEE"
        },
        select: { id: true, email: true, role: true, createdAt: true }
      });
    }

    const employee = await prisma.employee.create({
      data: {
        empCode: String(empCode).trim(),
        name: String(name).trim(),
        designation: String(designation).trim(),
        departmentId: depId,
        doj: new Date(doj),
        salary: sal,
        userId: createdUser ? createdUser.id : null
      },
      select: {
        id: true,
        empCode: true,
        name: true,
        designation: true,
        departmentId: true,
        doj: true,
        salary: true,
        status: true,
        userId: true,
        createdAt: true
      }
    });

    return res.status(201).json({
      employee,
      userCreated: createdUser
    });
  } catch (err) {
    // Unique violation for empCode/email/userId
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Duplicate value: empCode/email/user mapping already exists" });
    }
    console.error("createEmployee error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

/**
 * ✅ Assign an existing user to an existing employee
 * POST /api/employees/:id/assign-user
 * Body: { userId }
 */
async function assignUser(req, res) {
  try {
    const employeeId = Number(req.params.id);
    const { userId } = req.body || {};

    const uId = Number(userId);

    if (Number.isNaN(employeeId)) return res.status(400).json({ message: "Invalid employee id" });
    if (Number.isNaN(uId)) return res.status(400).json({ message: "userId must be a number" });

    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    const user = await prisma.user.findUnique({ where: { id: uId } });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Ensure user is EMPLOYEE role (optional but recommended)
    if (user.role !== "EMPLOYEE") {
      return res.status(400).json({ message: "User role must be EMPLOYEE to assign to an employee record" });
    }

    const updated = await prisma.employee.update({
      where: { id: employeeId },
      data: { userId: uId },
      select: {
        id: true,
        empCode: true,
        name: true,
        userId: true
      }
    });

    return res.json({ message: "User linked to employee ✅", employee: updated });
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "This user is already linked to another employee OR employee already linked." });
    }
    console.error("assignUser error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function employeeCount(req, res) {
  try {
    const count = await prisma.employee.count();
    res.json({ count });
  } catch (err) {
    console.error("employeeCount error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  listEmployees,
  createEmployee,
  assignUser,
  employeeCount
};
