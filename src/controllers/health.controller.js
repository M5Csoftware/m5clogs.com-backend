import mongoose from "mongoose";

export const getHealth = (_request, response) => {
  const isDatabaseReady = mongoose.connection.readyState === 1;

  response.status(isDatabaseReady ? 200 : 503).json({
    status: isDatabaseReady ? "ok" : "degraded",
    database: isDatabaseReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString()
  });
};
