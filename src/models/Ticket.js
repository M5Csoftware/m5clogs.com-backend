import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    shipmentReference: { type: String },
    status: { type: String, enum: ["open", "in-progress", "resolved", "closed"], default: "open" },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    assignedTo: { type: String },
  },
  { timestamps: true }
);

export const Ticket = mongoose.model("Ticket", ticketSchema);