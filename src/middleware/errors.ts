import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError, BadRequestError, NotFoundError } from "../errors.js";
import type { Logger } from "pino";

export function errorMiddleware(logger: Logger) {
  return (err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const requestId = res.locals.requestId;
    if (err instanceof AppError) {
      const error = {
        error: {
          code: err.code,
          message: err.message,
          requestId: requestId,
        },
      };
      logger.info(
        { code: err.code, status: err.statusCode, requestId },
        err.message,
      );
      res.status(err.statusCode).json(error);
    } else if (err instanceof ZodError) {
      const errCode = "VALIDATION_ERROR";
      const statusCode = 400;
      const error = {
        error: {
          code: errCode,
          message: "Validation failed",
          requestId: requestId,
          details: err.issues.map((issue) => {
            return {
              path: issue.path.join("."),
              message: issue.message,
            };
          }),
        },
      };
      logger.info(
        {
          code: errCode,
          status: statusCode,
          fields: err.issues.map((i) => i.path.join(".")),
          requestId,
        },
        err.message,
      );
      res.status(statusCode).json(error);
    } else {
      const error = {
        error: {
          code: "INTERNAL_ERROR",
          message: "Internal server error",
          requestId: requestId,
        },
      };
      logger.error({ err, requestId }, err.message);
      res.status(500).json(error);
    }
  };
}

export function notFoundHandler(
  _req: Request,
  _res: Response,
  next: NextFunction,
) {
  next(new NotFoundError());
}

export function translateBodyParserError(
  err: unknown,
  _req: Request,
  _res: Response,
  next: NextFunction,
) {
  const isParseError = isBodyParseError(err);

  if (isParseError) {
    return next(new BadRequestError());
  }

  next(err);
}

function isBodyParseError(err: unknown): err is Error & { type: string } {
  return (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    err.type === "entity.parse.failed"
  );
}
