import { Router } from "express";
import {
  addLog,
  addTalkUpdate,
  bulkMoveClients,
  createClient,
  createShipment,
  createTicket,
  getBootstrap,
  loginCrm,
  saveHubs,
  syncWebsiteData,
  updateClient,
  updateShipment,
  updateTicket,
  upsertEmployee,
  upsertVolume,
} from "../controllers/crm.controller.js";
import {
  requireCrmAdmin,
  requireCrmUser,
} from "../middleware/crmAuth.middleware.js";

export const crmRouter = Router();

// Public CRM login (supports both CRM employees & existing Admin accounts)
crmRouter.post("/auth/login", loginCrm);

// All routes below require valid JWT
crmRouter.use(requireCrmUser);

crmRouter.get("/bootstrap", getBootstrap);
crmRouter.post("/sync/website", syncWebsiteData);

// Employees
crmRouter.post("/employees", requireCrmAdmin, upsertEmployee);
crmRouter.put("/employees/:id", requireCrmAdmin, upsertEmployee);

// Clients & Leads
crmRouter.post("/clients", createClient);
crmRouter.put("/clients/:id", updateClient);
crmRouter.post("/clients/bulk-move", bulkMoveClients);

// Calls & Updates
crmRouter.post("/logs", addLog);
crmRouter.post("/talks", addTalkUpdate);

// Monthly Volume
crmRouter.post("/volumes", upsertVolume);

// Support Tickets
crmRouter.post("/tickets", createTicket);
crmRouter.put("/tickets/:id", updateTicket);

// Operations Shipments
crmRouter.post("/shipments", createShipment);
crmRouter.put("/shipments/:id", updateShipment);

// Settings
crmRouter.put("/settings/hubs", requireCrmAdmin, saveHubs);
