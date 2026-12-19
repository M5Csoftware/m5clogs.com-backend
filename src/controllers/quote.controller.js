import { QuoteRequest } from "../models/QuoteRequest.js";

function makeReference() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `Q${ymd}-${rand}`;
}

const REQUIRED = [
  "businessType",
  "name",
  "phone",
  "mode",
  "destinationCode",
  "weight",
  "product",
];

export async function createQuoteRequest(req, res) {
  try {
    const b = req.body || {};
    for (const key of REQUIRED) {
      if (b[key] === undefined || b[key] === null || b[key] === "") {
        return res.status(400).json({ message: `${key} is required` });
      }
    }
    if (!["business", "sole-proprietor"].includes(b.businessType)) {
      return res.status(400).json({ message: "Invalid businessType" });
    }
    if (!["parcel", "air", "sea"].includes(b.mode)) {
      return res.status(400).json({ message: "Invalid mode" });
    }
    if (!b.consent) {
      return res.status(400).json({ message: "consent is required" });
    }

    const weight = Number(b.weight);
    if (!Number.isFinite(weight) || weight <= 0) {
      return res
        .status(400)
        .json({ message: "weight must be a positive number" });
    }

    const length = Number(b.length) || 0;
    const width = Number(b.width) || 0;
    const height = Number(b.height) || 0;
    const volumetricWeight =
      length > 0 && width > 0 && height > 0
        ? (length * width * height) / 5000
        : 0;
    const chargeableWeight = Math.max(weight, volumetricWeight);

    const doc = await QuoteRequest.create({
      reference: makeReference(),
      businessType: b.businessType,
      name: String(b.name).trim(),
      businessName: b.businessName ? String(b.businessName).trim() : undefined,
      phone: String(b.phone).trim(),
      email: b.email ? String(b.email).trim().toLowerCase() : undefined,
      gstNumber: b.gstNumber
        ? String(b.gstNumber).trim().toUpperCase()
        : undefined,
      mode: b.mode,
      destinationCode: String(b.destinationCode),
      destination: String(b.destination || b.destinationCode),
      weight,
      length: length || undefined,
      width: width || undefined,
      height: height || undefined,
      volumetricWeight,
      chargeableWeight,
      product: String(b.product).trim(),
      quantity: b.quantity ? String(b.quantity).trim() : undefined,
      monthlyVolume: b.monthlyVolume
        ? String(b.monthlyVolume).trim()
        : undefined,
      pickupCity: b.pickupCity ? String(b.pickupCity).trim() : undefined,
      notes: b.notes ? String(b.notes).trim() : undefined,
      consent: true,
    });

    return res.status(201).json({
      ok: true,
      id: doc._id,
      reference: doc.reference,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not create quote request" });
  }
}

export async function listQuoteRequests(req, res) {
  const { status } = req.query || {};
  const filter = {};
  if (
    status &&
    ["new", "verified", "contacted", "converted", "closed"].includes(status)
  ) {
    filter.status = status;
  }
  const items = await QuoteRequest.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return res.json({ items });
}

export async function getQuoteRequest(req, res) {
  const doc = await QuoteRequest.findById(req.params.id).lean();
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function updateQuoteRequest(req, res) {
  const { status, salesNotes, verifiedBy } = req.body || {};
  const allowed = ["new", "verified", "contacted", "converted", "closed"];
  if (status && !allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const update = {};
  if (status) update.status = status;
  if (typeof salesNotes === "string") update.salesNotes = salesNotes;
  if (status === "verified" || status === "contacted") {
    update.verifiedBy = verifiedBy || "sales";
    update.verifiedAt = new Date();
  }

  const doc = await QuoteRequest.findByIdAndUpdate(req.params.id, update, {
    new: true,
  });
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function deleteQuoteRequest(req, res) {
  const r = await QuoteRequest.findByIdAndDelete(req.params.id);
  if (!r) return res.status(404).json({ message: "Not found" });
  return res.json({ ok: true });
}
