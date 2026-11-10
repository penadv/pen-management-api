import { test, expect } from "vitest";
import createApp from "../app.js";
import { type HealthChecker } from "../repository/HealthRepository.js";
import request from "supertest";
import { createFakeLogger } from "./test_helper.js";

test("DB health check throws ServiceUnavailableError when rejecting a promise", async () => {
  const { logger } = createFakeLogger();
  const fakeRepo: HealthChecker = {
    ping: async () => {
      throw new Error("DB issue");
    },
  };

  const app = createApp(logger, fakeRepo);
  const response = await request(app).get("/health/db");
  expect(response.body.error.code).toBe("DB_UNAVAILABLE");
  expect(response.status).toBe(503);
});

test("DB health check returns sucess when resolving a promise", async () => {
  const { logger } = createFakeLogger();
  const fakeRepo: HealthChecker = { ping: async () => {} };

  const app = createApp(logger, fakeRepo);
  const response = await request(app).get("/health/db");
  expect(response.body.status).toBe("ok");
  expect(response.status).toBe(200);
});
