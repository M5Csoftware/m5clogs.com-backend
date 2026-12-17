import { Router } from "express";
import {
  listShipments, createShipment, updateShipment, deleteShipment,
} from "../controllers/shipment.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

export const shipmentRouter = Router();
shipmentRouter.get("/", requireAdmin, listShipments);
shipmentRouter.post("/", requireAdmin, createShipment);
shipmentRouter.patch("/:id", requireAdmin, updateShipment);
shipmentRouter.delete("/:id", requireAdmin, deleteShipment);