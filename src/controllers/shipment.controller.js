import { Shipment } from "../models/Shipment.js";

export async function listShipments(req, res) {
  const limit = Math.min(Number(req.query.limit) || 10, 100);
  const items = await Shipment.find().sort({ updatedAt: -1 }).limit(limit).lean();
  return res.json({ items });
}

export async function createShipment(req, res) {
  const shipment = await Shipment.create(req.body);
  return res.status(201).json(shipment);
}

export async function updateShipment(req, res) {
  const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!shipment) return res.status(404).json({ message: "Not found" });
  return res.json(shipment);
}

export async function deleteShipment(req, res) {
  const r = await Shipment.findByIdAndDelete(req.params.id);
  if (!r) return res.status(404).json({ message: "Not found" });
  return res.json({ ok: true });
}