import { Router } from "express";
import { listTickets, createTicket, updateTicket } from "../controllers/ticket.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const ticketRouter = Router();
ticketRouter.get("/", requireAdmin, listTickets);
ticketRouter.post("/", createTicket);           // public: raise a ticket
ticketRouter.patch("/:id", requireAdmin, updateTicket);