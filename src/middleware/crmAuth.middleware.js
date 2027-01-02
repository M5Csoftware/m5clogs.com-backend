import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireCrmUser(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Missing auth token" });
  }

  try {
    const payload = jwt.verify(token, env.crmJwtSecret);
    if (payload?.typ !== "crm") {
      return res.status(401).json({ message: "Invalid CRM token" });
    }
    req.crmUser = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function requireCrmAdmin(req, res, next) {
  const user = req.crmUser;
  if (!user) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  if (user.dept === "admin") {
    return next();
  }
  return res.status(403).json({ message: "CRM Admin access required" });
}
