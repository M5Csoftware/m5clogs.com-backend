import { Router } from "express";
import { login, me } from "../controllers/auth.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const authRouter = Router();
authRouter.post("/login", login);
authRouter.get("/me", requireAdmin, me);