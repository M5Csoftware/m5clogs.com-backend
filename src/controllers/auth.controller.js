import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Admin } from "../models/Admin.js";
import { env } from "../config/env.js";

export async function login(req, res) {
  const { id, password } = req.body || {};
  if (!id || !password) {
    return res.status(400).json({ message: "ID and password required" });
  }

  const admin = await Admin.findOne({ adminId: id });
  if (!admin) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  admin.lastLogin = new Date();
  await admin.save();

  const token = jwt.sign(
    { sub: admin._id, adminId: admin.adminId, role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return res.json({
    token,
    admin: {
      id: admin.adminId,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
}

export async function me(req, res) {
  const admin = await Admin.findById(req.admin.sub).select("-passwordHash");
  if (!admin) return res.status(404).json({ message: "Not found" });
  return res.json({
    id: admin.adminId,
    name: admin.name,
    email: admin.email,
    role: admin.role,
  });
}