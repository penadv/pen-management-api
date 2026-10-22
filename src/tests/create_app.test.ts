import { expect, test } from "vitest";
import createApp from "../app.js";

test("Creating the Express app twice should return two different objects", async () => {
  const appOne = createApp();
  const appTwo = createApp();
  
  expect(appOne === appTwo).toBe(false);
});