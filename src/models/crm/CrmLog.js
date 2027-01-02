import mongoose from "mongoose";

const crmLogSchema = new mongoose.Schema(
  {
    t: { type: String, required: true, index: true },
    c: { type: String, required: true, index: true },
    cn: { type: String, default: "" },
    d: { type: String, default: "Outgoing call" },
    o: { type: String, default: "" },
    r: { type: String, default: "" },
    n: { type: String, default: "" },
    nt: { type: String, default: "" },
    k: { type: String, enum: ["sales", "cs"], required: true, index: true },
    m: { type: Number, default: 0 },
    u: { type: String, default: "", index: true },
    lr: { type: String, default: "" },
    lc: { type: String, default: "" },
    tk: { type: Number },
    isUpdateOnly: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CrmLog = mongoose.model("CrmLog", crmLogSchema);
