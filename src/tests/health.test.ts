import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";
import { createLogger } from "../logger.js";
import { loadConfig } from "../config.js";

test("GET /health", async () => {
  const logger = createLogger(loadConfig({ NODE_ENV: "test" }));
  const app = createApp(logger);
  const response = await request(app).get("/health");

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: "ok" });
});
