import mongoose from "mongoose";

const shipmentSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    service: {
      type: String,
      enum: ["E-commerce parcel", "Air cargo", "Sea freight", "Express parcel"],
      required: true,
    },
    destination: { type: String, required: true, trim: true },
    origin: { type: String, trim: true, default: "New Delhi, India" },
    status: {
      type: String,
      enum: ["Booked", "In transit", "Customs review", "Delivered", "Cancelled"],
      default: "Booked",
    },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer" },
    weightKg: { type: Number, default: 0 },
    value: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Shipment = mongoose.model("Shipment", shipmentSchema);