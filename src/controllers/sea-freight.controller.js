import { SeaFreight } from "../models/SeaFreight.js";

function makeReference() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `S${ymd}-${rand}`;
}

export async function createSeaFreight(req, res) {
  try {
    const b = req.body || {};
    const required = [
      "name",
      "phone",
      "shipperCity",
      "destinationPort",
      "volume",
      "commodity",
    ];
    for (const key of required) {
      if (!b[key] || String(b[key]).trim() === "") {
        return res.status(400).json({ message: `${key} is required` });
      }
    }
    if (!b.consent) {
      return res.status(400).json({ message: "consent is required" });
    }

    const doc = await SeaFreight.create({
      reference: makeReference(),
      name: String(b.name).trim(),
      phone: String(b.phone).trim(),
      email: b.email ? String(b.email).trim().toLowerCase() : undefined,
      shipperCity: String(b.shipperCity).trim(),
      destinationPort: String(b.destinationPort).trim(),
      containerType: ["lcl", "20ft", "40ft", "40hc", "unsure"].includes(
        b.containerType,
      )
        ? b.containerType
        : "unsure",
      volume: String(b.volume).trim(),
      commodity: String(b.commodity).trim(),
      grossWeightKg: b.grossWeightKg
        ? String(b.grossWeightKg).trim()
        : undefined,
      incoterm: ["EXW", "FOB", "CIF", "DDP", "DAP", "Not sure"].includes(
        b.incoterm,
      )
        ? b.incoterm
        : "Not sure",
      pickupDate: b.pickupDate ? String(b.pickupDate).trim() : undefined,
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
    return res
      .status(500)
      .json({ message: "Could not create sea freight enquiry" });
  }
}

export async function listSeaFreight(req, res) {
  const { status } = req.query || {};
  const filter = {};
  if (
    status &&
    ["new", "verified", "contacted", "converted", "closed"].includes(status)
  ) {
    filter.status = status;
  }
  const items = await SeaFreight.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return res.json({ items });
}

export async function getSeaFreight(req, res) {
  const doc = await SeaFreight.findById(req.params.id).lean();
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function updateSeaFreight(req, res) {
  const { status, salesNotes, verifiedBy } = req.body || {};
  const allowed = ["new", "verified", "contacted", "converted", "closed"];
  if (status && !allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  const update = {};
  if (status) update.status = status;
  if (typeof salesNotes === "string") update.salesNotes = salesNotes;
  if (status && (status === "verified" || status === "contacted")) {
    update.verifiedBy = verifiedBy || "sales";
    update.verifiedAt = new Date();
  }
  const doc = await SeaFreight.findByIdAndUpdate(req.params.id, update, {
    new: true,
  });
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function deleteSeaFreight(req, res) {
  const r = await SeaFreight.findByIdAndDelete(req.params.id);
  if (!r) return res.status(404).json({ message: "Not found" });
  return res.json({ ok: true });
}
