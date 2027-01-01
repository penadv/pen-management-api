import { expect, test } from "vitest";
import { verifyDjangoPassword } from "../auth/django-password.js";

const PASSWORD = "some-test-password";
const DEFAULT_FIXTURE =
  "pbkdf2_sha256$600000$659zaTkArlluLSqB8pDM97$0TzR0rq4H9VmWcFqeENZYVtf6l0rBB1Fi3rDsTT/TP0=";
const FAST_FIXTURE =
  "pbkdf2_sha256$1000$somesalt$su6kgDlROrMj1tZv0MOTZOWwaU+PM6U2cCiKvePeasU=";
const EMPTY_PART_FIXTURE =
  "pbkdf2_sha256$$659zaTkArlluLSqB8pDM97$0TzR0rq4H9VmWcFqeENZYVtf6l0rBB1Fi3rDsTT/TP0=";
const WRONG_LENGTH_FIXTURE =
  "pbkdf2_sha256$1000$659zaTkArlluLSqB8pDM97$0TzR0rq4H9VmWcFqeENZYVtFi3rDsTT/TP0=";

test("Correct password in default fixture returns true", async () => {
  const passwordVerify = await verifyDjangoPassword(PASSWORD, DEFAULT_FIXTURE);
  expect(passwordVerify).toBe(true);
});

test("Correct password in fast fixture returns true", async () => {
  const passwordVerify = await verifyDjangoPassword(PASSWORD, FAST_FIXTURE);
  expect(passwordVerify).toBe(true);
});

test("Wrong password in default and fast fixture returns false", async () => {
  const passwordVerifyDefault = await verifyDjangoPassword(
    "wrong-one",
    DEFAULT_FIXTURE,
  );
  const passwordVerifyFast = await verifyDjangoPassword(
    "wrong-one",
    FAST_FIXTURE,
  );
  expect(passwordVerifyDefault).toBe(false);
  expect(passwordVerifyFast).toBe(false);
});

test("Unusable password returns false", async () => {
  const passwordVerify = await verifyDjangoPassword(
    PASSWORD,
    "!" + "x".repeat(40),
  );
  expect(passwordVerify).toBe(false);
});

test.each([
  ["empty string", ""],
  ["one part", "a"],
  ["three parts", "a$b$c"],
  ["five parts", `${FAST_FIXTURE}$junk`],
])("wrong part count: %s returns false", async (_label, encoded) => {
  await expect(verifyDjangoPassword(PASSWORD, encoded)).resolves.toBe(false);
});

test("Empty parts returns false", async () => {
  const passwordVerify = await verifyDjangoPassword(
    PASSWORD,
    EMPTY_PART_FIXTURE,
  );
  expect(passwordVerify).toBe(false);
});

test.each([
  ["zero", "0"],
  ["letters", "abc"],
  ["negative", "-5"],
])("bad iterations: %s returns false", async (_label, iterations) => {
  const encoded = `pbkdf2_sha256$${iterations}$somesalt$su6kgDlROrMj1tZv0MOTZOWwaU+PM6U2cCiKvePeasU=`;
  await expect(verifyDjangoPassword(PASSWORD, encoded)).resolves.toBe(false);
});

test("Stored hash of the wrong length returns false", async () => {
  const passwordVerify = await verifyDjangoPassword(
    PASSWORD,
    WRONG_LENGTH_FIXTURE,
  );
  expect(passwordVerify).toBe(false);
});

test("Empty password against a valid hash returns false", async () => {
  const passwordVerify = await verifyDjangoPassword("", DEFAULT_FIXTURE);
  expect(passwordVerify).toBe(false);
});
