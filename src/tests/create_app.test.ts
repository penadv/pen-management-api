import { expect, test } from "vitest";
import createApp from "../app.js";
import { createLogger } from "../logger.js";
import { loadConfig } from "../config.js";

test("Creating the Express app twice should return two different objects", async () => {
  const logger = createLogger(loadConfig({ NODE_ENV: "test" }));
  const appOne = createApp(logger);
  const appTwo = createApp(logger);

  expect(appOne === appTwo).toBe(false);
});
