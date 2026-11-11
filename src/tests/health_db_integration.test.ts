import { test, expect } from "vitest";
import createApp from "../app.js";
import request from "supertest";
import { createFakeLogger } from "./test_helper.js";
import { HealthRepository } from "../repository/HealthRepository.js";
import { createPool } from "../db.js";
import { loadConfig } from "../config.js";

test("GET /health/db returns 200 when the database is reachable", async () => {
  const { app, pool } = buildApp(
    "postgresql://admin:admin@localhost:5432/test",
  );
  try {
    const response = await request(app).get("/health/db");
    expect(response.status).toBe(200);
  } finally {
    await pool.end();
  }
});

test("GET /health/db returns 503 when the database is not reachable due to wrong port", async () => {
  const { app, pool } = buildApp(
    "postgresql://admin:admin@localhost:5400/test",
  );
  try {
    const response = await request(app).get("/health/db");
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("DB_UNAVAILABLE");
  } finally {
    await pool.end();
  }
});

function buildApp(databaseUrl: string) {
  const { logger } = createFakeLogger();
  const env = loadConfig({
    NODE_ENV: "test",
    DATABASE_URL: process.env.DATABASE_URL ?? databaseUrl,
  });
  const pool = createPool(env, logger);
  const healthRepo = new HealthRepository(pool);
  const app = createApp(logger, healthRepo);
  return { app, pool };
}
