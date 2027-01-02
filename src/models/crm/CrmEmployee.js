import mongoose from "mongoose";

const targetSchema = new mongoose.Schema(
  {
    calls: Number,
    ship: Number,
    rev: Number,
    newc: Number,
    tk: Number,
    csat: Number,
    jobs: Number,
    ont: Number,
  },
  { _id: false },
);

const crmEmployeeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    dept: {
      type: String,
      enum: ["sales", "cs", "ops", "admin"],
      required: true,
      index: true,
    },
    designation: { type: String, default: "", trim: true },
    manager: { type: String, default: "" },
    phone: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    joined: { type: String, default: "" },
    active: { type: Boolean, default: true },
    target: { type: targetSchema, default: () => ({}) },
    passwordHash: { type: String, default: "" },
    demo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CrmEmployee = mongoose.model("CrmEmployee", crmEmployeeSchema);
