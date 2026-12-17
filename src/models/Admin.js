import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    adminId: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: "Administrator" },
    email: { type: String, default: "admin@m5clogs.com" },
    role: { type: String, enum: ["admin", "superadmin"], default: "admin" },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

export const Admin = mongoose.model("Admin", adminSchema);