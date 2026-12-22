import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    shipmentReference: { type: String, trim: true }, // AWB or M5C ref
    issue: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ["Normal", "Urgent: shipment at risk"],
      default: "Normal",
    },
    details: { type: String, required: true, trim: true },
    consent: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["new", "in-progress", "resolved", "closed"],
      default: "new",
      index: true,
    },
    agentNotes: { type: String, trim: true },
    handledBy: { type: String, trim: true },
    handledAt: { type: Date },
  },
  { timestamps: true },
);

export const Ticket = mongoose.model("Ticket", ticketSchema);
