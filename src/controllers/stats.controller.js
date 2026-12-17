import { Shipment } from "../models/Shipment.js";
import { Ticket } from "../models/Ticket.js";
import { Contact } from "../models/Contact.js";

export async function getStats(_req, res) {
  const [
    activeShipments,
    openTickets,
    newEnquiries,
    shipmentsTotal,
    delivered,
    newThisWeek,
    unresolvedTickets,
    totalTickets,
    resolvedTickets,
    inTransit,
    customsReview,
    newToday,
  ] = await Promise.all([
    Shipment.countDocuments({ status: { $in: ["Booked", "In transit", "Customs review"] } }),
    Ticket.countDocuments({ status: { $in: ["open", "in-progress"] } }),
    Contact.countDocuments({ status: "new" }),
    Shipment.countDocuments(),
    Shipment.countDocuments({ status: "Delivered" }),
    Shipment.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 864e5) } }),
    Ticket.countDocuments({ status: "open" }),
    Ticket.countDocuments(),
    Ticket.countDocuments({ status: "resolved" }),
    Shipment.countDocuments({ status: "In transit" }),
    Shipment.countDocuments({ status: "Customs review" }),
    Contact.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
  ]);

  const revAgg = await Shipment.aggregate([
    { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 864e5) } } },
    { $group: { _id: null, total: { $sum: "$value" } } },
  ]);
  const revenue = revAgg[0]?.total || 0;

  const inTransitPct = shipmentsTotal ? Math.round((inTransit / shipmentsTotal) * 100) : 0;
  const customsPct = shipmentsTotal ? Math.round((customsReview / shipmentsTotal) * 100) : 0;
  const resolutionPct = totalTickets ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

  return res.json({
    cards: [
      { label: "Active shipments", value: String(activeShipments), change: `+${newThisWeek} this week`, tone: "red" },
      { label: "Open tickets", value: String(openTickets), change: `${unresolvedTickets} need attention`, tone: "amber" },
      { label: "New enquiries", value: String(newEnquiries), change: `+${newToday} today`, tone: "blue" },
      { label: "Monthly revenue", value: `₹${formatINR(revenue)}`, change: `${delivered} delivered`, tone: "green" },
    ],
    progress: [
      { label: "In transit", value: inTransitPct },
      { label: "Customs clearance", value: customsPct },
      { label: "Ticket resolution", value: resolutionPct },
    ],
  });
}

function formatINR(n) {
  if (n >= 10000000) return `${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}