import express from "express";
import request from "supertest";
import { vi, test, expect } from "vitest";
import { createShutdown } from "../registerShutdown.js";
import { createFakeLogger } from "./test_helper.js";
import type { Pool } from "pg";

test("Exits with 0 after closing the server and the pool", async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  let markStarted!: () => void;
  const started = new Promise<void>((resolve) => {
    markStarted = resolve;
  });

  const app = express();
  app.get("/slow-route", async (_, res) => {
    markStarted();
    await gate;
    res.sendStatus(200);
  });
  const server = app.listen(0, () => {});

  const pool: Pick<Pool, "end"> = { end: vi.fn(async () => {}) };
  const { logger } = createFakeLogger();
  const exit = vi.fn();
  const shutdown = createShutdown(server, pool, logger, exit, 100);

  request(server).get("/slow-route").end();
  await started;

  const done = shutdown();
  await new Promise<void>((resolve) => setImmediate(resolve));

  expect(exit).not.toHaveBeenCalled();

  release();
  await done;
  
  expect(exit).toHaveBeenCalled();
  expect(exit).toHaveBeenCalledWith(0);
});
