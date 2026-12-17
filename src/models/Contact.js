import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    topic: { type: String, trim: true },       // contact form dropdown
    product: { type: String, trim: true },     // health-check form
    message: { type: String, trim: true },
    consent: { type: Boolean, default: false },
    kind: {
      type: String,
      enum: ["contact", "health-check"],
      default: "contact",
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  { timestamps: true }
);

export const Contact = mongoose.model("Contact", contactSchema);