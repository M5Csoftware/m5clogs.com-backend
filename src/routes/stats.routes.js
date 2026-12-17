import { Router } from "express";
import { getStats } from "../controllers/stats.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const statsRouter = Router();
statsRouter.get("/", requireAdmin, getStats);