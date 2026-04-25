// backend/src/modules/documents/documents.controller.js

const path = require("path");
const prisma = require("../../config/db");
const { uploadDir } = require("./upload");

function canAccessEmployee(req, employeeId) {
  const role = req.user.role;
  if (role === "HR" || role === "ADMIN") return true;
  return req.user.employeeId && req.user.employeeId === employeeId;
}

async function uploadDocument(req, res) {
  try {
    const { employeeId, type } = req.body || {};
    const empId = Number(employeeId);

    if (Number.isNaN(empId)) return res.status(400).json({ message: "employeeId must be a number" });
    if (!req.file) return res.status(400).json({ message: "file is required" });

    // Only HR/Admin upload in MVP
    if (!(req.user.role === "HR" || req.user.role === "ADMIN")) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const emp = await prisma.employee.findUnique({ where: { id: empId } });
    if (!emp) return res.status(404).json({ message: "Employee not found" });

    const doc = await prisma.employeeDocument.create({
      data: {
        employeeId: empId,
        type: type || "OTHER",
        originalName: req.file.originalname,
        storedName: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
        uploadedBy: req.user.id
      }
    });

    return res.status(201).json(doc);
  } catch (err) {
    console.error("uploadDocument error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function listEmployeeDocs(req, res) {
  try {
    const empId = Number(req.params.employeeId);
    if (Number.isNaN(empId)) return res.status(400).json({ message: "Invalid employeeId" });

    if (!canAccessEmployee(req, empId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const docs = await prisma.employeeDocument.findMany({
      where: { employeeId: empId },
      orderBy: { id: "desc" }
    });

    return res.json(docs);
  } catch (err) {
    console.error("listEmployeeDocs error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

async function downloadDoc(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: "Invalid document id" });

    const doc = await prisma.employeeDocument.findUnique({ where: { id } });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    if (!canAccessEmployee(req, doc.employeeId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const filePath = path.join(uploadDir, doc.storedName);
    res.setHeader("Content-Type", doc.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${doc.originalName}"`);
    return res.sendFile(filePath);
  } catch (err) {
    console.error("downloadDoc error:", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  uploadDocument,
  listEmployeeDocs,
  downloadDoc
};
