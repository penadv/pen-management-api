import type { Request, Response, NextFunction } from "express";
import type { Logger } from "pino";

export function loggerMiddleware(logger: Logger) {
  return (req: Request, res: Response, next: NextFunction) => {
    const incomingReqID = req.get("X-Request-ID");
    const requestId = incomingReqID ? incomingReqID : crypto.randomUUID();
    res.locals.requestId = requestId;
    res.setHeader("x-request-id", requestId);

    const startTime = performance.now();
    res.on("finish", () => {
      const logObject = {
        method: req.method,
        status: res.statusCode,
        path: req.path,
        durationMs: Math.floor(performance.now() - startTime),
        requestId: requestId,
      };
      logger.info(logObject, "request completed");
    });
    next();
  };
}
