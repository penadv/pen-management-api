import { expect, test } from "vitest";
import { ConfigError, loadConfig } from "../config.js";

test("Uses default when env is empty", () => {
  const env = loadConfig({ DATABASE_URL: "postgresql://" });
  expect(env.PORT).toBe(3000);
  expect(env.NODE_ENV).toBe("development");
  expect(env.LOG_LEVEL).toBe("info");
});

test("Check reading PORT from env", () => {
  const env = loadConfig({ PORT: "8080", DATABASE_URL: "postgresql://" });
  expect(env.PORT).toBe(8080);
});

test("Reject wrong NODE_ENV value", () => {
  expect(() => {
    loadConfig({ NODE_ENV: "staging", DATABASE_URL: "postgresql://" });
  }).toThrow(ConfigError);
});

test.each(["abc", "0", "70000", "3.5"])(
  "Reject non-numeric and non-int port numbers: tested port = %i",
  (port) => {
    expect(() => {
      loadConfig({ PORT: port, DATABASE_URL: "postgresql://" });
    }).toThrow(ConfigError);
  },
);
