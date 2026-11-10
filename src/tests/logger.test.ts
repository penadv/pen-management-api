import { test, expect } from "vitest";
import { createLogger } from "../logger.js";
import { loadConfig } from "../config.js";

test("NODE_ENV: test gives level silent when LOG_LEVEL: debug", () => {
  const testConfig = loadConfig({
    NODE_ENV: "test",
    LOG_LEVEL: "debug",
    DATABASE_URL: "postgresql://",
  });
  const testLogger = createLogger(testConfig);
  expect(testLogger.level).toBe("silent");
});

test("NODE_ENV: production gives level debug when LOG_LEVEL: debug", () => {
  const testConfig = loadConfig({
    NODE_ENV: "production",
    LOG_LEVEL: "debug",
    DATABASE_URL: "postgresql://",
  });
  const testLogger = createLogger(testConfig);
  expect(testLogger.level).toBe("debug");
});
