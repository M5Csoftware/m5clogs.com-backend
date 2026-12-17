import { Router } from "express";
import {
  createContact, listContacts, updateContact, deleteContact,
} from "../controllers/contact.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const contactRouter = Router();
contactRouter.post("/", createContact);              // public — LeadForm
contactRouter.get("/", requireAdmin, listContacts);  // admin
contactRouter.patch("/:id", requireAdmin, updateContact);
contactRouter.delete("/:id", requireAdmin, deleteContact);