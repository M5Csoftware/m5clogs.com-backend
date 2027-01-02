import mongoose from "mongoose";

const crmShipmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientId: { type: String, required: true, index: true },
    cn: { type: String, default: "" },
    awb: { type: String, default: "" },
    mode: { type: String, default: "E-commerce" },
    carrier: { type: String, default: "" },
    dest: { type: String, default: "" },
    pcs: { type: Number, default: 1 },
    wt: { type: Number, default: 0 },
    dim: { type: String, default: "" },
    pickup: { type: String, default: "" },
    eta: { type: String, default: "" },
    assignee: { type: String, default: "", index: true },
    delay: { type: String, default: "" },
    stage: {
      type: String,
      enum: [
        "Pickup pending",
        "Picked up",
        "At hub",
        "Export cleared",
        "In transit",
        "Customs hold",
        "Delivered",
      ],
      default: "Pickup pending",
      index: true,
    },
    created: { type: String, required: true },
    updated: { type: String, required: true },
    deliveredOn: { type: String, default: "" },
    bookedBy: { type: String, default: "" },
    note: { type: String, default: "" },
    demo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CrmShipment = mongoose.model("CrmShipment", crmShipmentSchema);
