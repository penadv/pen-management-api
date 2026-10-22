import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";

test("GET /health", async () => {
  const app = createApp();
  const response = await request(app).get("/health");

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ "status": "ok" });
});
