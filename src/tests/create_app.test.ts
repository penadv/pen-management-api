import { expect, test } from "vitest";
import createApp from "../app.js";
import { createLogger } from "../logger.js";
import { loadConfig } from "../config.js";
import type { HealthChecker } from "../repository/HealthRepository.js";

test("Creating the Express app twice should return two different objects", async () => {
  const logger = createLogger(
    loadConfig({ NODE_ENV: "test", DATABASE_URL: "postgresql://" }),
  );
  const fakeRepo: HealthChecker = { ping: async () => {} };
  const appOne = createApp(logger, fakeRepo);
  const appTwo = createApp(logger, fakeRepo);

  expect(appOne === appTwo).toBe(false);
});
