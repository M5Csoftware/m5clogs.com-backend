import bcrypt from "bcryptjs";
import { Admin } from "../models/Admin.js";
import { Shipment } from "../models/Shipment.js";
import { Ticket } from "../models/Ticket.js";
import { env } from "./env.js";

export async function seedAdmin() {
  const existing = await Admin.findOne({ adminId: env.adminId });

  if (!existing) {
    await Admin.create({
      adminId: env.adminId,
      passwordHash: await bcrypt.hash(env.adminPassword, 10),
    });
    console.log(`Seeded admin: ${env.adminId}`);
  } else if (!(await bcrypt.compare(env.adminPassword, existing.passwordHash))) {
    existing.passwordHash = await bcrypt.hash(env.adminPassword, 10);
    await existing.save();
    console.log(`Updated admin password: ${env.adminId}`);
  }

  if ((await Shipment.countDocuments()) === 0) {
    await Shipment.insertMany([
      { reference: "M5C847291", service: "E-commerce parcel", destination: "United States", status: "In transit", value: 82000 },
      { reference: "M5C391058", service: "Air cargo", destination: "United Kingdom", status: "Customs review", value: 145000 },
      { reference: "M5C102884", service: "Sea freight", destination: "United Arab Emirates", status: "Booked", value: 210000 },
      { reference: "M5C775120", service: "Express parcel", destination: "Australia", status: "Delivered", value: 96000 },
    ]);
    console.log("📦 Seeded sample shipments");
  }

  if ((await Ticket.countDocuments()) === 0) {
    await Ticket.insertMany([
      { ticketId: "TKT-A1", subject: "Customs delay", description: "Stuck at customs", customerName: "R. Sharma", customerEmail: "r@example.com", status: "open", priority: "high" },
      { ticketId: "TKT-A2", subject: "Address update", description: "Change delivery address", customerName: "A. Patel", customerEmail: "a@example.com", status: "resolved", priority: "medium" },
    ]);
    console.log("🎫 Seeded sample tickets");
  }
}