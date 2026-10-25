import { expect, test } from "vitest";
import { loadConfig } from "../config.js";

test("Check env values", async () => {
  const env = loadConfig({
    NODE_ENV: "development",
    PORT: "3000",
  });

  expect(env.NODE_ENV).toBe("development");
  expect(env.NODE_ENV).not.toBe("staging");
  expect(env.NODE_ENV).not.toBe("testing");
  expect(env.PORT).toBe(3000);
  expect(env.PORT).not.toBe("abc");
  expect(env.PORT).not.toBe(7000);
});
