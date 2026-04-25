// backend/src/modules/auth/auth.controller.js

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../../config/db");

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // ✅ include employee so we can embed employeeId in JWT
    const user = await prisma.user.findUnique({
      where: { email },
      include: { employee: true }
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // ✅ token now carries employeeId (needed for attendance/leave etc.)
    const token = jwt.sign(
      { id: user.id, role: user.role, employeeId: user.employee?.id || null },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      role: user.role,
      employeeId: user.employee?.id || null
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

// OPTIONAL: quick user creation for testing
async function register(req, res) {
  try {
    const { email, password, role } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const hashed = bcrypt.hashSync(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        role: role || "EMPLOYEE"
      },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return res.status(201).json(user);
  } catch (err) {
    // unique constraint violation
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Email already exists" });
    }
    console.error("Register error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  login,
  register
};
