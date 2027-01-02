import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { statsRouter } from "./routes/stats.routes.js";
import { shipmentRouter } from "./routes/shipment.routes.js";
import { ticketRouter } from "./routes/ticket.routes.js";
import { contactRouter } from "./routes/contact.routes.js";
import { quoteRouter } from "./routes/quote.routes.js";
import { blogRouter, adminBlogRouter } from "./routes/blog.routes.js";
import { uploadRouter } from "./routes/upload.routes.js";
import { seaFreightRouter } from "./routes/sea-freight.routes.js";
import { crmRouter } from "./routes/crm.routes.js";

export const app = express();

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, Postman, mobile apps, server-to-server)
      if (!origin) return callback(null, true);

      // Allow any explicitly configured origin
      if (env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Allow Tauri desktop app origins
      if (
        origin === "http://tauri.localhost" ||
        origin === "https://tauri.localhost" ||
        origin === "tauri://localhost"
      ) {
        return callback(null, true);
      }

      // Helpful during development: allow Vercel *preview* deployments
      // (comment out for strict production)
      if (
        origin.endsWith(".vercel.app") &&
        origin.includes("m5clogs-com-frontend")
      ) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
  }),
);

// Higher body limit strictly for authenticated image uploads only.
app.use("/api/admin/upload", uploadRouter);

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/stats", statsRouter);
app.use("/api/shipments", shipmentRouter);
app.use("/api/tickets", ticketRouter);
app.use("/api/contact", contactRouter);
app.use("/api/quotes", quoteRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/admin/blogs", adminBlogRouter);
app.use("/api/sea-freight", seaFreightRouter);
app.use("/api/crm", crmRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});
