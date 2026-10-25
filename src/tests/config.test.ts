import { expect, test } from "vitest";
import { loadConfig } from "../config.js";
import { ConfigError } from "../config.js";

test("Uses default when env is empty", () => {
  const env = loadConfig({});
  expect(env.PORT).toBe(3000);
  expect(env.NODE_ENV).toBe("development");
  expect(env.LOG_LEVEL).toBe("info");
});

test("Check if the port is a valid number", () => {
  const env = loadConfig({ PORT: "8080" });
  expect(env.PORT).toBe(8080);
});

test("Reject wrong NODE_ENV value", () => {
  expect(() => {
    loadConfig({ NODE_ENV: "staging" });
  }).toThrow(ConfigError);
});

test.each(["abc", "0", "70000", "3.5"])(
  "Reject non-numeric and non-int port numbers",
  (port) => {
    expect(() => {
      loadConfig({ PORT: port });
    }).toThrow(ConfigError);
  },
);
