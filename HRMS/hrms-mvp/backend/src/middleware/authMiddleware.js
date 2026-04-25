// backend/src/middleware/authMiddleware.js

const jwt = require("jsonwebtoken");

function authMiddleware(allowedRoles = []) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({ message: "Unauthorized: token missing" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // role check (if roles are specified)
      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ message: "Forbidden: insufficient role" });
      }

      req.user = decoded; // { id, role, employeeId? }
      next();
    } catch (err) {
      return res.status(401).json({ message: "Unauthorized: invalid token" });
    }
  };
}

module.exports = authMiddleware;
