import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { statsRouter } from "./routes/stats.routes.js";
import { shipmentRouter } from "./routes/shipment.routes.js";
import { ticketRouter } from "./routes/ticket.routes.js";
import { contactRouter } from "./routes/contact.routes.js";

export const app = express();

app.use(
  cors({
    origin: env.corsOrigin, // http://localhost:3000
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/stats", statsRouter);
app.use("/api/shipments", shipmentRouter);
app.use("/api/tickets", ticketRouter);
app.use("/api/contact", contactRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});