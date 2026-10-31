import * as z from "zod";
import { expect, test } from "vitest";
import request from "supertest";
import express from "express";
import {
  errorMiddleware,
  notFoundHandler,
  translateBodyParserError,
} from "../middleware/errors.js";
import { NotFoundError } from "../errors.js";
import pino from "pino";
import { loggerMiddleware } from "../middleware/loggerMiddleware.js";

test("Returns 404 in the error shape for an unmatched route", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/no-such-page");
  expect(response.body.error.code).toBe("NOT_FOUND");
  expect(response.status).toBe(404);
});

test("Returns 500 and hides the message for an unexpected error", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/throw-generic-error");
  expect(response.body.error.code).toBe("INTERNAL_ERROR");
  expect(JSON.stringify(response.body)).not.toContain("secret");
  expect(response.status).toBe(500);
});

test("Uses the status, code and message of an AppError", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/throw-app-error");
  expect(response.body.error.message).toBe("test");
  expect(response.status).toBe(404);
});

test("Throw ZodError that has details listing of errors", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/zod-error");
  expect(response.body.error.code).toBe("VALIDATION_ERROR");
  expect(response.body.error.details[0].message).toBe(
    "Invalid input: expected string, received undefined",
  );
  expect(response.body.error.details[0].path).toBe("name");
  expect(response.status).toBe(400);
});

test("Handling async route that rejects", async () => {
  const { app } = buildTestApp();
  const response = await request(app).get("/async-route-error");
  expect(response.body.error.code).toBe("INTERNAL_ERROR");
  expect(response.status).toBe(500);
});

test("Handling Malformed JSON data", async () => {
  const { app } = buildTestApp();
  const response = await request(app)
    .post("/bad-json")
    .set("Content-Type", "application/json")
    .send('{"key": "value", "isValid": true');
  expect(response.body.error.code).toBe("BAD_REQUEST");
  expect(response.status).toBe(400);
});

test("The 500 error is logged with a stack", async () => {
  const { app, lines } = buildTestApp();
  const response = await request(app).get("/throw-generic-error");
  expect(response.body.error.code).toBe("INTERNAL_ERROR");
  expect(response.status).toBe(500);
  const log = JSON.parse(lines[0]!);
  expect(log.level).toBe(50);
  expect(log.err.message).toBe("secret");
  expect(log.err.stack).toBeDefined();
  expect(JSON.stringify(response.body)).not.toContain("secret");
});

test("The requestId in an error body equals the x-request-id header and the log", async () => {
  const { app, lines } = buildTestApp();
  const response = await request(app).get("/internal-error");
  expect(lines[0]).not.toBe(undefined);
  const log = JSON.parse(lines[0]!);
  expect(response.body.error.requestId).toEqual(log.requestId);
  expect(response.body.error.requestId).toEqual(
    response.headers["x-request-id"],
  );
});

function buildTestApp() {
  const lines: string[] = [];
  const logger = pino({ level: "info" }, { write: (line) => lines.push(line) });

  const app = express();

  app.use(loggerMiddleware(logger));
  app.use(express.json());
  app.get("/throw-generic-error", () => {
    throw new Error("secret");
  });
  app.get("/throw-app-error", () => {
    throw new NotFoundError("test");
  });
  app.get("/zod-error", () => {
    const testSchema = z.object({
      name: z.string(),
    });
    testSchema.parse({});
  });
  app.get("/async-route-error", async () => {
    throw new Error("test");
  });
  app.post("/bad-json", (_, res) => {
    res.send({ status: "not ok" });
  });

  app.use(notFoundHandler);
  app.use(translateBodyParserError);
  app.use(errorMiddleware(logger));

  return { app, lines };
}
