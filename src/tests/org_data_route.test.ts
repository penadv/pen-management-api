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
  const orgDataKeys = Object.keys(response.body);

  expect(response.status).toBe(200);
  expect(response.headers["content-type"]).includes("application/json");
  expect(response.headers["Authorization"]).toBeUndefined();
  expect(orgDataKeys).includes("business_units");
  expect(orgDataKeys).includes("order_business_units");
  expect(orgDataKeys).includes("legal_entities");
  expect(orgDataKeys).includes("branches_by_legal_entity");
  expect(orgDataKeys).includes("currencies");
  expect(orgDataKeys).includes("procurement_currencies");
  expect(response.body["currencies"][0].value).includes("USD");
});

test("POST /api/v1/org-date/ throws a MethodNotAllowedError and returns 405 status code with header Allow: GET", async () => {
  const { logger } = createFakeLogger();
  const fakeRepo: HealthChecker = { ping: async () => {} };
  const app = createApp(logger, fakeRepo);
  const response = await request(app).post("/api/v1/org-data/");
  expect(response.status).toBe(405);
  expect(response.headers["allow"]).toBe("GET");
});
