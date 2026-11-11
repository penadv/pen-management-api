import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";
import type { HealthChecker } from "../repository/HealthRepository.js";
import { createFakeLogger } from "./test_helper.js";

test("The real app answers an unknown route with a 404 in the error shape", async () => {
  const { logger, lines } = createFakeLogger();
  const fakeRepo: HealthChecker = { ping: async () => {} };
  const app = createApp(logger, fakeRepo);
  const response = await request(app).get("/no-such-route");
  expect(lines.length).toBeGreaterThan(0);
  expect(response.body.error.code).toBe("NOT_FOUND");
  expect(response.status).toBe(404);
  expect(response.body.error.requestId).toBe(response.headers["x-request-id"]);
});
