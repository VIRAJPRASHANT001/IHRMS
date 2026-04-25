// backend/src/modules/documents/documents.routes.js

const express = require("express");
const router = express.Router();

const auth = require("../../middleware/authMiddleware");
const { upload } = require("./upload");
const { uploadDocument, listEmployeeDocs, downloadDoc } = require("./documents.controller");

// Upload (HR/Admin only)
router.post("/upload", auth(["HR", "ADMIN"]), upload.single("file"), uploadDocument);

// List docs for an employee (HR/Admin or self)
router.get("/employee/:employeeId", auth(["EMPLOYEE", "HR", "ADMIN"]), listEmployeeDocs);

// Download a doc (HR/Admin or self)
router.get("/:id/download", auth(["EMPLOYEE", "HR", "ADMIN"]), downloadDoc);

module.exports = router;
