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
        requestId: res.locals.requestId,
      },
    };
    res.status(err.statusCode).json(error);
  } else if (err instanceof ZodError) {
    const error = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        requestId: res.locals.requestId,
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
        requestId: res.locals.requestId,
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
