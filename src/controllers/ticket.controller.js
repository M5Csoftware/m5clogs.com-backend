import { Ticket } from "../models/Ticket.js";

export async function listTickets(_req, res) {
  const items = await Ticket.find().sort({ createdAt: -1 }).lean();
  return res.json({ items });
}

export async function createTicket(req, res) {
  const ticketId = `TKT-${Date.now().toString(36).toUpperCase()}`;
  const ticket = await Ticket.create({ ...req.body, ticketId });
  return res.status(201).json(ticket);
}

export async function updateTicket(req, res) {
  const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!ticket) return res.status(404).json({ message: "Not found" });
  return res.json(ticket);
}