import { Router } from "express";
import {
  createQuoteRequest,
  listQuoteRequests,
  getQuoteRequest,
  updateQuoteRequest,
  deleteQuoteRequest,
} from "../controllers/quote.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const quoteRouter = Router();

quoteRouter.post("/", createQuoteRequest); // public — QuoteForm
quoteRouter.get("/", requireAdmin, listQuoteRequests); // admin
quoteRouter.get("/:id", requireAdmin, getQuoteRequest);
quoteRouter.patch("/:id", requireAdmin, updateQuoteRequest);
quoteRouter.delete("/:id", requireAdmin, deleteQuoteRequest);
