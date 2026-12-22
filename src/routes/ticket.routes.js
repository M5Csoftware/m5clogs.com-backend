import { Router } from "express";
import {
  createTicket,
  listTickets,
  getTicket,
  updateTicket,
  deleteTicket,
} from "../controllers/ticket.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const ticketRouter = Router();

ticketRouter.post("/", createTicket); // public — SupportTicketForm
ticketRouter.get("/", requireAdmin, listTickets); // admin
ticketRouter.get("/:id", requireAdmin, getTicket);
ticketRouter.patch("/:id", requireAdmin, updateTicket);
ticketRouter.delete("/:id", requireAdmin, deleteTicket);
