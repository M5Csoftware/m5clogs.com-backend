import mongoose from "mongoose";

const seaFreightSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    shipperCity: { type: String, required: true, trim: true },
    destinationPort: { type: String, required: true, trim: true },
    containerType: {
      type: String,
      enum: ["lcl", "20ft", "40ft", "40hc", "unsure"],
      default: "unsure",
    },
    volume: { type: String, required: true, trim: true },
    commodity: { type: String, required: true, trim: true },
    grossWeightKg: { type: String, trim: true },
    incoterm: {
      type: String,
      enum: ["EXW", "FOB", "CIF", "DDP", "DAP", "Not sure"],
      default: "Not sure",
    },
    pickupDate: { type: String, trim: true },
    notes: { type: String, trim: true },
    consent: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["new", "verified", "contacted", "converted", "closed"],
      default: "new",
      index: true,
    },
    salesNotes: { type: String, trim: true },
    verifiedBy: { type: String, trim: true },
    verifiedAt: { type: Date },
  },
  { timestamps: true },
);

export const SeaFreight = mongoose.model("SeaFreight", seaFreightSchema);
