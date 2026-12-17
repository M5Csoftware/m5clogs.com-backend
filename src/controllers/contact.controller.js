import { Contact } from "../models/Contact.js";

export async function createContact(req, res) {
  const { name, phone, email, topic, product, message, consent, kind } =
    req.body || {};

  const resolvedKind = kind === "health-check" ? "health-check" : "contact";

  // Shared required
  if (!name || !phone) {
    return res.status(400).json({ message: "name and phone are required" });
  }

  // Per-kind required
  if (resolvedKind === "health-check") {
    if (!product) {
      return res
        .status(400)
        .json({ message: "product is required for health-check" });
    }
  } else {
    if (!message) {
      return res.status(400).json({ message: "message is required" });
    }
  }

  const doc = await Contact.create({
    name,
    phone,
    email,
    topic,
    product,
    message,
    consent: Boolean(consent),
    kind: resolvedKind,
  });

  return res.status(201).json({ ok: true, id: doc._id });
}

export async function listContacts(_req, res) {
  const items = await Contact.find().sort({ createdAt: -1 }).limit(100).lean();
  return res.json({ items });
}
export async function updateContact(req, res) {
  const { status } = req.body || {};
  if (!["new", "contacted", "closed"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  const doc = await Contact.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!doc) return res.status(404).json({ message: "Not found" });
  return res.json(doc);
}

export async function deleteContact(req, res) {
  const r = await Contact.findByIdAndDelete(req.params.id);
  if (!r) return res.status(404).json({ message: "Not found" });
  return res.json({ ok: true });
}