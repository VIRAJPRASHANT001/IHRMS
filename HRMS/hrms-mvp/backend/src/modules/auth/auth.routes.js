// backend/src/modules/auth/auth.routes.js

const express = require("express");
const router = express.Router();

const { login, register } = require("./auth.controller");

// POST /api/auth/login
router.post("/login", login);

// OPTIONAL: POST /api/auth/register (for testing)
router.post("/register", register);

module.exports = router;
