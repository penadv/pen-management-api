import { test, expect } from "vitest";
import express from "express";
import request from "supertest";
import pino from "pino";
import { loggerMiddleware } from "../middleware/loggerMiddleware.js";

test("The ID is generated when the client sends none", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/ok");
  expect(response.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
});

test("A client-sent ID is echoed back", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/ok").set("x-request-id", "123");
  expect(response.headers["x-request-id"]).toBe("123");
});

test("One log line is written, with the right fields", async () => {
  const { app, lines } = buildTestApp();
  const response = await request(app).get("/ok");

  expect(lines).toHaveLength(1);
  expect(lines[0]).toBeDefined();

  const entry = JSON.parse(lines[0]!);
  expect(entry.method).toBe("GET");
  expect(entry.path).toBe("/ok");
  expect(entry.status).toBe(200);
  expect(entry.requestId).toBe(response.headers["x-request-id"]);
  expect(typeof entry.durationMs).toBe("number");
});

function buildTestApp() {
  const lines: string[] = [];
  const logger = pino({ level: "info" }, { write: (line) => lines.push(line) });

  const app = express();
  app.use(loggerMiddleware(logger));
  app.get("/ok", (_, res) => {
    return res.send("ok");
  });
  return { app, lines };
}
