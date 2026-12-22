import { Ticket } from "../models/Ticket.js";

function makeReference() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate(),
  ).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `T${ymd}-${rand}`;
}

export async function createTicket(req, res) {
  try {
    const b = req.body || {};
    const required = ["name", "phone", "issue", "details"];
    for (const key of required) {
      if (!b[key] || String(b[key]).trim() === "") {
        return res.status(400).json({ message: `${key} is required` });
      }
    }
    if (!b.consent) {
      return res.status(400).json({ message: "consent is required" });
    }

    const doc = await Ticket.create({
      reference: makeReference(),
      name: String(b.name).trim(),
      phone: String(b.phone).trim(),
      email: b.email ? String(b.email).trim().toLowerCase() : undefined,
      shipmentReference: b.shipmentReference
        ? String(b.shipmentReference).trim()
        : undefined,
      issue: String(b.issue).trim(),
      priority:
        b.priority === "Urgent: shipment at risk"
          ? "Urgent: shipment at risk"
          : "Normal",
      details: String(b.details).trim(),
      consent: true,
    });

    return res.status(201).json({
      ok: true,
      id: doc._id,
      reference: doc.reference,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Could not create ticket" });
  }
}

export async function listTickets(req, res) {
  const { status } = req.query || {};
  const filter = {};
  if (status && ["new", "in-progress", "resolved", "closed"].includes(status)) {
    filter.status = status;
  }
  const items = await Ticket.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return res.json({ items });
}

export async function getTicket(req, res) {
  const doc = await Ticket.findById(req.params.id).lean();
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function updateTicket(req, res) {
  const { status, agentNotes, handledBy } = req.body || {};
  const allowed = ["new", "in-progress", "resolved", "closed"];
  if (status && !allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  const update = {};
  if (status) update.status = status;
  if (typeof agentNotes === "string") update.agentNotes = agentNotes;
  if (status && status !== "new") {
    update.handledBy = handledBy || "support";
    update.handledAt = new Date();
  }
  const doc = await Ticket.findByIdAndUpdate(req.params.id, update, {
    new: true,
  });
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function deleteTicket(req, res) {
  const r = await Ticket.findByIdAndDelete(req.params.id);
  if (!r) return res.status(404).json({ message: "Not found" });
  return res.json({ ok: true });
}
