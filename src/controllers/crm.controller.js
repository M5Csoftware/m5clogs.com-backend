import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env.js";
import { Contact } from "../models/Contact.js";
import { QuoteRequest } from "../models/QuoteRequest.js";
import { Ticket as WebsiteTicket } from "../models/Ticket.js";
import { CrmEmployee } from "../models/crm/CrmEmployee.js";
import { CrmClient } from "../models/crm/CrmClient.js";
import { CrmLog } from "../models/crm/CrmLog.js";
import { CrmVolume } from "../models/crm/CrmVolume.js";
import { CrmTicket } from "../models/crm/CrmTicket.js";
import { CrmShipment } from "../models/crm/CrmShipment.js";
import { CrmSettings } from "../models/crm/CrmSettings.js";

const rid = (prefix) =>
  `${prefix}-${crypto.randomBytes(4).toString("hex")}`;

const normPh = (p) => {
  let d = String(p || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
};

const serviceFromMode = (mode) => {
  if (mode === "air") return "Air freight";
  if (mode === "sea") return "Sea freight";
  return "E-commerce";
};

function sanitizeEmp(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.passwordHash;
  delete obj._id;
  delete obj.__v;
  return obj;
}

function stripMongo(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  return obj;
}

function addOfficeHours(start, hours) {
  const d = new Date(start);
  let left = hours * 60;
  const open = 10;
  const close = 19;
  for (let guard = 0; left > 0 && guard < 2000; guard++) {
    if (d.getDay() === 0 || d.getHours() >= close) {
      d.setDate(d.getDate() + 1);
      d.setHours(open, 0, 0, 0);
      continue;
    }
    if (d.getHours() < open) {
      d.setHours(open, 0, 0, 0);
      continue;
    }
    const end = new Date(d);
    end.setHours(close, 0, 0, 0);
    const avail = (end.getTime() - d.getTime()) / 6e4;
    if (left <= avail) {
      d.setMinutes(d.getMinutes() + left);
      left = 0;
    } else {
      left -= avail;
      d.setDate(d.getDate() + 1);
      d.setHours(open, 0, 0, 0);
    }
  }
  return d;
}

export async function loginCrm(req, res) {
  const { email, id, password } = req.body || {};
  const loginKey = String(email || id || "").trim().toLowerCase();
  if (!loginKey || !password) {
    return res.status(400).json({ message: "Email/ID and password required" });
  }

  // First-time bootstrap: if no CRM employees exist yet, create the initial CRM owner
  const count = await CrmEmployee.countDocuments();
  if (count === 0) {
    const initialEmail = env.crmAdminEmail.trim().toLowerCase();
    const hash = await bcrypt.hash(env.crmAdminPassword, 10);
    await CrmEmployee.create({
      id: "emp-boss",
      name: "Altaf Khan",
      dept: "admin",
      designation: "Founder & Managing Director",
      email: initialEmail,
      active: true,
      passwordHash: hash,
    });
  }

  const emp = await CrmEmployee.findOne({
    active: { $ne: false },
    $or: [{ email: loginKey }, { id: loginKey }],
  });

  if (!emp || !emp.passwordHash) {
    return res.status(401).json({ message: "Invalid CRM credentials" });
  }

  const ok = await bcrypt.compare(password, emp.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid CRM credentials" });
  }

  const token = jwt.sign(
    {
      typ: "crm",
      sub: emp.id,
      name: emp.name,
      dept: emp.dept,
    },
    env.crmJwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );

  return res.json({ token, employee: sanitizeEmp(emp) });
}

export async function getBootstrap(_req, res) {
  const [emps, clients, logs, volumes, tickets, ships, settingsDoc] =
    await Promise.all([
      CrmEmployee.find().lean(),
      CrmClient.find().lean(),
      CrmLog.find().sort({ t: -1 }).limit(2000).lean(),
      CrmVolume.find().lean(),
      CrmTicket.find().lean(),
      CrmShipment.find().lean(),
      CrmSettings.findOne({ key: "main" }).lean(),
    ]);

  const employees = {};
  for (const e of emps) employees[e.id] = sanitizeEmp(e);

  const clientMap = {};
  for (const c of clients) clientMap[c.id] = stripMongo(c);

  const volMap = {};
  for (const v of volumes) volMap[v.id] = stripMongo(v);

  const ticketMap = {};
  for (const t of tickets) ticketMap[t.id] = stripMongo(t);

  const shipMap = {};
  for (const s of ships) shipMap[s.id] = stripMongo(s);

  const talks = {};
  const callLogs = [];
  for (const l of logs) {
    const clean = stripMongo(l);
    if (!talks[clean.c]) talks[clean.c] = [];
    talks[clean.c].push(clean);
    if (!clean.isUpdateOnly) callLogs.push(clean);
  }

  return res.json({
    employees,
    clients: clientMap,
    tickets: ticketMap,
    ships: shipMap,
    volumes: volMap,
    logs: callLogs,
    talks,
    links: {},
    settings: settingsDoc
      ? { hubs: settingsDoc.hubs }
      : {
          hubs: [
            "Delhi Hub",
            "Mumbai Hub",
            "Bengaluru Hub",
            "Jaipur Hub",
            "Surat Hub",
          ],
        },
  });
}

export async function upsertEmployee(req, res) {
  const id = req.params.id || req.body?.id || rid("emp");
  const { password, ...rest } = req.body || {};
  if (!rest.name || !rest.dept) {
    return res.status(400).json({ message: "Name and department required" });
  }
  const update = { ...rest, id };
  if (password && String(password).length >= 6) {
    update.passwordHash = await bcrypt.hash(String(password), 10);
  }
  const emp = await CrmEmployee.findOneAndUpdate(
    { id },
    { $set: update },
    { upsert: true, new: true },
  );
  return res.json(sanitizeEmp(emp));
}

export async function createClient(req, res) {
  const body = req.body || {};
  if (!body.company) {
    return res.status(400).json({ message: "Company name is required" });
  }
  const id = body.id || rid("cl");
  const doc = await CrmClient.create({
    ...body,
    id,
    created: body.created || new Date().toISOString(),
  });
  return res.status(201).json(stripMongo(doc));
}

export async function updateClient(req, res) {
  const { id } = req.params;
  const doc = await CrmClient.findOneAndUpdate(
    { id },
    { $set: req.body || {} },
    { new: true },
  );
  if (!doc) return res.status(404).json({ message: "Client not found" });
  return res.json(stripMongo(doc));
}

export async function bulkMoveClients(req, res) {
  const { ids, owner } = req.body || {};
  if (!Array.isArray(ids) || !ids.length || !owner) {
    return res.status(400).json({ message: "ids[] and owner are required" });
  }
  const result = await CrmClient.updateMany(
    { id: { $in: ids } },
    { $set: { owner } },
  );
  return res.json({ updated: result.modifiedCount });
}

export async function addLog(req, res) {
  const { item, booking } = req.body || {};
  if (!item || !item.c || !item.k) {
    return res.status(400).json({ message: "Invalid log item" });
  }
  const createdLog = await CrmLog.create({
    ...item,
    t: item.t || new Date().toISOString(),
    u: item.u || req.crmUser?.sub || "",
    isUpdateOnly: false,
  });

  const client = await CrmClient.findOne({ id: item.c });
  if (client) {
    const hist = [stripMongo(createdLog), ...(client.hist || [])].slice(0, 30);
    if (item.k === "cs") {
      client.csLastAt = item.t;
      client.csLastOut = item.o;
      client.csLastRem = item.r;
      client.csNext = item.n;
      client.hist = hist;
    } else {
      client.lastAt = item.t;
      client.lastOut = item.o;
      client.lastRem = item.r;
      client.next = item.n;
      client.nt = item.nt;
      client.hist = hist;
      if (item.lr) {
        client.lostReason = item.lr;
        client.lostTo = item.lc || "";
      }
      if (item.o === "Booked a shipment") {
        client.stage = "Active client";
        if (!client.wonAt) client.wonAt = item.t;
      }
    }
    await client.save();
  }

  let createdShip = null;
  if (booking && item.k === "sales" && item.o === "Booked a shipment") {
    const opsHead =
      (await CrmEmployee.findOne({
        dept: "ops",
        active: { $ne: false },
        designation: /head|lead|manager/i,
      })) ||
      (await CrmEmployee.findOne({ dept: "ops", active: { $ne: false } }));

    createdShip = await CrmShipment.create({
      id: rid("sh"),
      clientId: item.c,
      cn: client?.company || item.cn || "",
      awb: "",
      mode: ["E-commerce", "Express", "Air freight", "Sea freight"].includes(
        client?.service,
      )
        ? client.service
        : "Express",
      carrier: "",
      dest: client?.dest || "",
      pcs: booking.pcs || 1,
      wt: booking.wt || 0,
      dim: "",
      pickup: booking.pickup,
      eta: "",
      assignee: opsHead?.id || "",
      delay: "",
      stage: "Pickup pending",
      created: item.t,
      updated: item.t,
      deliveredOn: "",
      bookedBy: req.crmUser?.sub || item.u || "",
      note: String(item.r || "").slice(0, 300),
    });
  }

  return res.status(201).json({
    log: stripMongo(createdLog),
    shipment: createdShip ? stripMongo(createdShip) : null,
  });
}

export async function addTalkUpdate(req, res) {
  const { clientId, text, k } = req.body || {};
  if (!clientId || !text) {
    return res.status(400).json({ message: "clientId and text are required" });
  }
  const client = await CrmClient.findOne({ id: clientId });
  const doc = await CrmLog.create({
    t: new Date().toISOString(),
    c: clientId,
    cn: client?.company || "",
    u: req.crmUser?.sub || "",
    k: k === "cs" ? "cs" : "sales",
    d: "Update",
    o: "Update",
    r: String(text).slice(0, 2000),
    n: "",
    nt: "",
    m: 0,
    isUpdateOnly: true,
  });
  return res.status(201).json(stripMongo(doc));
}

export async function upsertVolume(req, res) {
  const { clientId, month, shipments, revenue, owner } = req.body || {};
  if (!clientId || !month) {
    return res.status(400).json({ message: "clientId and month are required" });
  }
  const id = `${clientId}_${month}`;
  const doc = await CrmVolume.findOneAndUpdate(
    { id },
    {
      $set: {
        id,
        clientId,
        month,
        shipments: Number(shipments) || 0,
        revenue: Number(revenue) || 0,
        owner: owner || "",
        by: req.crmUser?.sub || "",
      },
    },
    { upsert: true, new: true },
  );
  return res.json(stripMongo(doc));
}

export async function createTicket(req, res) {
  const body = req.body || {};
  const id = body.id || rid("tk");
  const now = new Date().toISOString();
  const doc = await CrmTicket.create({
    ...body,
    id,
    created: body.created || now,
    updatedAt: body.updatedAt || now,
  });
  return res.status(201).json(stripMongo(doc));
}

export async function updateTicket(req, res) {
  const { id } = req.params;
  const doc = await CrmTicket.findOneAndUpdate(
    { id },
    { $set: { ...(req.body || {}), updatedAt: new Date().toISOString() } },
    { new: true },
  );
  if (!doc) return res.status(404).json({ message: "Ticket not found" });
  return res.json(stripMongo(doc));
}

export async function createShipment(req, res) {
  const body = req.body || {};
  const id = body.id || rid("sh");
  const now = new Date().toISOString();
  const doc = await CrmShipment.create({
    ...body,
    id,
    created: body.created || now,
    updated: body.updated || now,
  });
  return res.status(201).json(stripMongo(doc));
}

export async function updateShipment(req, res) {
  const { id } = req.params;
  const doc = await CrmShipment.findOneAndUpdate(
    { id },
    { $set: { ...(req.body || {}), updated: new Date().toISOString() } },
    { new: true },
  );
  if (!doc) return res.status(404).json({ message: "Shipment not found" });
  return res.json(stripMongo(doc));
}

export async function saveHubs(req, res) {
  const { hubs } = req.body || {};
  if (!Array.isArray(hubs) || !hubs.length) {
    return res.status(400).json({ message: "hubs[] is required" });
  }
  const clean = [...new Set(hubs.map((h) => String(h).trim()).filter(Boolean))].slice(0, 40);
  const doc = await CrmSettings.findOneAndUpdate(
    { key: "main" },
    { $set: { key: "main", hubs: clean } },
    { upsert: true, new: true },
  );
  return res.json({ hubs: doc.hubs });
}

/**
 * Pulls new website QuoteRequest, Contact, and Ticket entries into CRM
 * automatically — deduped by `websiteRef` and normalized phone number.
 */
export async function syncWebsiteData(_req, res) {
  const stats = { quotesAdded: 0, contactsAdded: 0, ticketsAdded: 0 };

  const defaultSales = await CrmEmployee.findOne({
    dept: "sales",
    active: { $ne: false },
  }).lean();
  const defaultCs = await CrmEmployee.findOne({
    dept: "cs",
    active: { $ne: false },
  }).lean();

  // 1) Quote requests -> Sales leads
  const quotes = await QuoteRequest.find().sort({ createdAt: -1 }).limit(200).lean();
  for (const q of quotes) {
    const ref = `quote:${q.reference}`;
    const exists = await CrmClient.findOne({ websiteRef: ref }).lean();
    if (exists) continue;
    const phoneNorm = normPh(q.phone);
    if (phoneNorm.length >= 8) {
      const byPhone = await CrmClient.findOne({
        phone: new RegExp(phoneNorm.slice(-10)),
      }).lean();
      if (byPhone) continue;
    }
    await CrmClient.create({
      id: rid("cl"),
      company: q.businessName || q.name,
      person: q.name,
      phone: q.phone,
      email: q.email || "",
      city: q.pickupCity || "",
      product: q.product || "",
      service: serviceFromMode(q.mode),
      dest: q.destination || "",
      source: "Website quote",
      stage: "New lead",
      owner: defaultSales?.id || "",
      potential: q.monthlyVolume || "",
      next: new Date().toISOString().slice(0, 10),
      created: new Date(q.createdAt || Date.now()).toISOString(),
      lastRem: q.notes || `Quote ref ${q.reference} (${q.chargeableWeight} kg)`,
      websiteRef: ref,
    });
    stats.quotesAdded++;
  }

  // 2) Contact / Health-check forms -> Sales leads
  const contacts = await Contact.find().sort({ createdAt: -1 }).limit(200).lean();
  for (const c of contacts) {
    const ref = `contact:${c._id}`;
    const exists = await CrmClient.findOne({ websiteRef: ref }).lean();
    if (exists) continue;
    const phoneNorm = normPh(c.phone);
    if (phoneNorm.length >= 8) {
      const byPhone = await CrmClient.findOne({
        phone: new RegExp(phoneNorm.slice(-10)),
      }).lean();
      if (byPhone) continue;
    }
    await CrmClient.create({
      id: rid("cl"),
      company: c.name,
      person: c.name,
      phone: c.phone,
      email: c.email || "",
      product: c.product || "",
      source: c.kind === "health-check" ? "Website quote" : "Google",
      stage: "New lead",
      owner: defaultSales?.id || "",
      next: new Date().toISOString().slice(0, 10),
      created: new Date(c.createdAt || Date.now()).toISOString(),
      lastRem: c.message || c.topic || "Website inquiry",
      websiteRef: ref,
    });
    stats.contactsAdded++;
  }

  // 3) Website support tickets -> CRM tickets
  const webTickets = await WebsiteTicket.find().sort({ createdAt: -1 }).limit(200).lean();
  for (const t of webTickets) {
    const ref = `ticket:${t.reference}`;
    const exists = await CrmTicket.findOne({ websiteRef: ref }).lean();
    if (exists) continue;

    // Match or create client
    const phoneNorm = normPh(t.phone);
    let client =
      phoneNorm.length >= 8
        ? await CrmClient.findOne({
            phone: new RegExp(phoneNorm.slice(-10)),
          })
        : null;
    if (!client) {
      client = await CrmClient.create({
        id: rid("cl"),
        company: t.name,
        person: t.name,
        phone: t.phone,
        email: t.email || "",
        source: "Existing client",
        stage: "Active client",
        owner: defaultSales?.id || "",
        created: new Date(t.createdAt || Date.now()).toISOString(),
        websiteRef: `ticket-client:${t.reference}`,
      });
    }

    const createdAt = new Date(t.createdAt || Date.now());
    const urgency = t.priority?.includes("Urgent") ? "urgent" : "normal";
    const due = addOfficeHours(createdAt, urgency === "urgent" ? 2 : 8);

    await CrmTicket.create({
      id: rid("tk"),
      no: t.reference,
      clientId: client.id,
      cn: client.company,
      awb: t.shipmentReference || "",
      issue: t.issue || "Something else",
      channel: "Website ticket",
      urgency,
      status:
        t.status === "resolved" || t.status === "closed"
          ? "Resolved"
          : t.status === "in-progress"
            ? "In progress"
            : "Open",
      assignee: defaultCs?.id || "",
      created: createdAt.toISOString(),
      updatedAt: new Date(t.updatedAt || createdAt).toISOString(),
      due: due.toISOString(),
      notes: t.details
        ? [{ t: createdAt.toISOString(), u: "", x: t.details }]
        : [],
      websiteRef: ref,
    });
    stats.ticketsAdded++;
  }

  return res.json({ ok: true, ...stats });
}
