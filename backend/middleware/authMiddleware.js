
import jwt from "jsonwebtoken";
import db from "../config/database.js";
import { isJwtSecretConfigured } from "../utils/generateToken.js";
import { hasRoleAccess } from "../constants/roles.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!isJwtSecretConfigured()) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is not configured securely",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (!decoded || typeof decoded !== "object" || !Number.isSafeInteger(Number(decoded.id)) || Number(decoded.id) < 1) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
    }

    const [users] = await db.execute(
      "SELECT id, full_name, email, role, status FROM users WHERE id = ? LIMIT 1",
      [decoded.id]
    );

    if (users.length === 0 || users[0].status !== "active") {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive account",
      });
    }

    req.user = { ...users[0], id: Number(users[0].id) };
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !hasRoleAccess(req.user.role, roles)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};
