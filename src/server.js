import mongoose from "mongoose";

import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { seedAdmin } from "./config/seed.js";

const server = app.listen(env.port, async () => {
  console.log(`Server listening on port ${env.port}`);

  try {
    await connectDatabase();
    await seedAdmin();
  } catch (error) {
    console.error("Failed to initialize MongoDB:", error);
    process.exit(1);
  }
});

const shutdown = async (signal) => {
  console.log(`${signal} received. Closing server.`);

  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
