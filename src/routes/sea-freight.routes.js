import { Router } from "express";
import {
  createSeaFreight,
  listSeaFreight,
  getSeaFreight,
  updateSeaFreight,
  deleteSeaFreight,
} from "../controllers/sea-freight.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const seaFreightRouter = Router();

seaFreightRouter.post("/", createSeaFreight); // public
seaFreightRouter.get("/", requireAdmin, listSeaFreight); // admin
seaFreightRouter.get("/:id", requireAdmin, getSeaFreight);
seaFreightRouter.patch("/:id", requireAdmin, updateSeaFreight);
seaFreightRouter.delete("/:id", requireAdmin, deleteSeaFreight);
