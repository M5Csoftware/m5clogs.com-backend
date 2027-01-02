import mongoose from "mongoose";

const ticketNoteSchema = new mongoose.Schema(
  {
    t: { type: String, required: true },
    u: { type: String, default: "" },
    x: { type: String, required: true },
    auto: { type: Number },
  },
  { _id: false },
);

const crmTicketSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    no: { type: String, required: true, index: true },
    clientId: { type: String, required: true, index: true },
    cn: { type: String, default: "" },
    awb: { type: String, default: "" },
    issue: { type: String, required: true },
    channel: { type: String, default: "Phone" },
    urgency: { type: String, enum: ["normal", "urgent"], default: "normal" },
    status: {
      type: String,
      enum: ["Open", "In progress", "Waiting on client", "Resolved"],
      default: "Open",
      index: true,
    },
    assignee: { type: String, default: "", index: true },
    created: { type: String, required: true },
    updatedAt: { type: String, required: true },
    due: { type: String, default: "" },
    firstAt: { type: String, default: "" },
    resolvedAt: { type: String, default: "" },
    root: { type: String, default: "" },
    resolution: { type: String, default: "" },
    refund: { type: Number, default: 0 },
    csat: { type: Number, default: 0 },
    notes: { type: [ticketNoteSchema], default: [] },
    websiteRef: { type: String, default: "", index: true },
    demo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CrmTicket = mongoose.model("CrmTicket", crmTicketSchema);
