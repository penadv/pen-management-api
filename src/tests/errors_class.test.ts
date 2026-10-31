import { expect, test } from "vitest";
import {
  AppError,
  BadRequestError,
  NotFoundError,
  ValidationError,
} from "../errors.js";

test("NotFoundError is an instance of AppError and Error", () => {
  const error = new NotFoundError();
  expect(error).instanceOf(AppError);
  expect(error).instanceOf(Error);
  expect(error.name).toBe("NotFoundError");
  expect(error.statusCode).toBe(404);
  expect(error.code).toBe("NOT_FOUND");
});

test("ValidationError is an instance of AppError and Error", () => {
  const error = new ValidationError();
  expect(error).instanceOf(AppError);
  expect(error).instanceOf(Error);
  expect(error.name).toBe("ValidationError");
  expect(error.statusCode).toBe(400);
  expect(error.code).toBe("VALIDATION_ERROR");
});

test("BadRequesetError is an instance of AppError and Error", () => {
  const error = new BadRequestError();
  expect(error).instanceOf(AppError);
  expect(error).instanceOf(Error);
  expect(error.name).toBe("BadRequestError");
  expect(error.statusCode).toBe(400);
  expect(error.code).toBe("BAD_REQUEST");
});
