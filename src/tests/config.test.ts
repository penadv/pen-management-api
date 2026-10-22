import { expect, test } from "vitest";
import { config } from "../config.js";

test("Check all the required config for development", () => {
  expect(config.NODE_ENV).toBe("development");
  expect(config.PORT).not.toBe("abc");
});