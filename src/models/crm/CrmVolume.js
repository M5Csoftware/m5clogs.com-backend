import mongoose from "mongoose";

const crmVolumeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientId: { type: String, required: true, index: true },
    month: { type: String, required: true, index: true },
    shipments: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 },
    owner: { type: String, default: "" },
    by: { type: String, default: "" },
    demo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CrmVolume = mongoose.model("CrmVolume", crmVolumeSchema);
