import { test, expect } from "vitest";
import { createLogger } from "../logger.js";

test("NODE_ENV: test gives level silent when LOG_LEVEL: debug", () => {
  const testLogger = createLogger({
    PORT: 3000,
    NODE_ENV: "test",
    LOG_LEVEL: "debug",
  });
  expect(testLogger.level).toBe("silent");
});

test("NODE_ENV: production gives level debug when LOG_LEVEL: debug", () => {
  const testLogger = createLogger({
    PORT: 3000,
    NODE_ENV: "production",
    LOG_LEVEL: "debug",
  });
  expect(testLogger.level).toBe("debug");
});
