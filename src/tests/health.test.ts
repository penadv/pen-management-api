import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";
import { createLogger } from "../logger.js";
import { loadConfig } from "../config.js";
import type { HealthChecker } from "../repository/HealthRepository.js";

test("GET /health", async () => {
  const logger = createLogger(
    loadConfig({ NODE_ENV: "test", DATABASE_URL: "postgresql://" }),
  );
  const fakeRepo: HealthChecker = { ping: async () => {} };
  const app = createApp(logger, fakeRepo);
  const response = await request(app).get("/health");

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: "ok" });
});
