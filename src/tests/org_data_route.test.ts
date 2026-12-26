import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";
import { createFakeLogger } from "./test_helper.js";
import type { HealthChecker } from "../repository/HealthRepository.js";

test("GET /api/v1/org-date/ returns JSON body with 200 status code with no Authorization header", async () => {
  const { logger } = createFakeLogger();
  const fakeRepo: HealthChecker = { ping: async () => {} };
  const app = createApp(logger, fakeRepo);
  const response = await request(app).get("/api/v1/org-data/");
  expect(response.status).toBe(200);
  expect(response.headers["content-type"]).includes("application/json");
  expect(response.headers["Authorization"]).toBeUndefined();
});

test("POST /api/v1/org-date/ throws a MethodNotAllowedError and returns 405 status code with header Allow: GET", async () => {
  const { logger } = createFakeLogger();
  const fakeRepo: HealthChecker = { ping: async () => {} };
  const app = createApp(logger, fakeRepo);
  const response = await request(app).post("/api/v1/org-data/");
  expect(response.status).toBe(405);
  expect(response.headers["allow"]).toBe("GET");
});
