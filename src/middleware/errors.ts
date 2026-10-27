import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError, NotFoundError } from "../errors.js";

export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    const error = {
      error: {
        code: err.code,
        message: err.message,
        requestId: "3f2c9a1e-...",
      },
    };
    res.status(err.statusCode).json(error);
  } else if (err instanceof ZodError) {
    const error = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        requestId: "3f2c9a1e-...",
        details: err.issues.map((issue) => {
          return {
            path: issue.path.join(","),
            message: issue.message,
          };
        }),
      },
    };
    res.status(400).json(error);
  } else {
    const error = {
      error: {
        code: "INTERNAL_ERROR",
        message: "Internal server error",
        requestId: "3f2c9a1e-...",
      },
    };
    res.status(500).json(error);
  }
}

export function notFoundHandler(
  _req: Request,
  _res: Response,
  next: NextFunction,
) {
  next(new NotFoundError());
}
