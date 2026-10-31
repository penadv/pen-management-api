import * as z from "zod";
import { expect, test } from "vitest";
import request from "supertest";
import express from "express";
import { errorMiddleware, notFoundHandler } from "../middleware/errors.js";
import { NotFoundError } from "../errors.js";
import pino from "pino";

test("Returns 404 in the error shape for an unmatched route", async () => {
  const app = buildTestApp();
  const response = await request(app).get("/no-such-page");
  expect(response.body.error.code).toBe("NOT_FOUND");
  expect(response.status).toBe(404);
});

test("Returns 500 and hides the message for an unexpected error", async () => {
  const app = buildTestApp();
  const response = await request(app).get("/throw-generic-error");
  expect(response.body.error.code).toBe("INTERNAL_ERROR");
  expect(JSON.stringify(response.body)).not.toContain("secret");
  expect(response.status).toBe(500);
});

test("Uses the status, code and message of an AppError", async () => {
  const app = buildTestApp();
  const response = await request(app).get("/throw-app-error");
  expect(response.body.error.message).toBe("test");
  expect(response.status).toBe(404);
});

test("Throw ZodError that has details listing of errors", async () => {
  const app = buildTestApp();
  const response = await request(app).get("/zod-error");
  expect(response.body.error.code).toBe("VALIDATION_ERROR");
  expect(response.body.error.details[0].message).toBe(
    "Invalid input: expected string, received undefined",
  );
  expect(response.body.error.details[0].path).toBe("name");
  expect(response.status).toBe(400);
});

test("Handling async route that rejects", async () => {
  const app = buildTestApp();
  const response = await request(app).get("/async-route-error");
  expect(response.body.error.code).toBe("INTERNAL_ERROR");
  expect(response.status).toBe(500);
});

function buildTestApp() {
  const lines: string[] = [];
  const logger = pino({ level: "info" }, { write: (line) => lines.push(line) });

  const app = express();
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
  app.use(notFoundHandler);
  app.use(errorMiddleware(logger));

  return app;
}
