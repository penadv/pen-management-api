import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";
import pino from "pino";

test("The real app answers an unknown route with a 404 in the error shape", async () => {
  const lines: string[] = [];
  const logger = pino({ level: "info" }, { write: (line) => lines.push(line) });
  const app = createApp(logger);
  const response = await request(app).get("/no-such-route");
  expect(lines.length).toBeGreaterThan(0);
  expect(response.body.error.code).toBe("NOT_FOUND");
  expect(response.status).toBe(404);
  expect(response.body.error.requestId).toBe(response.headers["x-request-id"]);
});
