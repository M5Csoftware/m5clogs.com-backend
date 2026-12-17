import assert from "node:assert/strict";
import test from "node:test";

import request from "supertest";

process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/m5clogs-test";
const { app } = await import("../src/app.js");

test("GET /health returns a health response", async () => {
  const response = await request(app).get("/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { ok: true });
});

test("unknown routes return 404", async () => {
  const response = await request(app).get("/unknown");

  assert.equal(response.status, 404);
});

test("POST /api/auth/login rejects missing credentials", async () => {
  const response = await request(app).post("/api/auth/login").send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "ID and password required");
});
