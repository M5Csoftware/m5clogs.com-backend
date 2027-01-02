import mongoose from "mongoose";

const crmSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    hubs: {
      type: [String],
      default: [
        "Delhi Hub",
        "Mumbai Hub",
        "Bengaluru Hub",
        "Jaipur Hub",
        "Surat Hub",
      ],
    },
  },
  { timestamps: true },
);

export const CrmSettings = mongoose.model("CrmSettings", crmSettingsSchema);
