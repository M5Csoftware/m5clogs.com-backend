import mongoose from "mongoose";

const quoteRequestSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    businessType: {
      type: String,
      enum: ["business", "sole-proprietor"],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    businessName: { type: String, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    gstNumber: { type: String, trim: true, uppercase: true },

    mode: { type: String, enum: ["parcel", "air", "sea"], required: true },
    destinationCode: { type: String, required: true },
    destination: { type: String, required: true },

    weight: { type: Number, required: true },
    length: { type: Number },
    width: { type: Number },
    height: { type: Number },
    volumetricWeight: { type: Number, default: 0 },
    chargeableWeight: { type: Number, required: true },

    product: { type: String, required: true, trim: true },
    quantity: { type: String, trim: true },
    monthlyVolume: { type: String, trim: true },
    pickupCity: { type: String, trim: true },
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

export const QuoteRequest = mongoose.model("QuoteRequest", quoteRequestSchema);
