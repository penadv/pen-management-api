import express from "express";
import { loggerMiddleware } from "./middleware/loggerMiddleware.js";
import type { Logger } from "pino";
import {
  errorMiddleware,
  notFoundHandler,
  translateBodyParserError,
} from "./middleware/errors.js";
import { MethodNotAllowedError, ServiceUnavailableError } from "./errors.js";
import type { HealthChecker } from "./repository/HealthRepository.js";
import { orgData } from "./org-data.js";

export default function createApp(logger: Logger, healthRepo: HealthChecker) {
  const app = express();

  app.use(loggerMiddleware(logger));
  app.use(express.json());

  app.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  app.get("/health/db", async (_, res) => {
    try {
      await healthRepo.ping();
      res.json({ status: "ok" });
    } catch (error) {
      logger.error({ err: error }, "DB health check failed");
      throw new ServiceUnavailableError();
    }
  });

  app.get("/api/v1/org-data/", (_, res) => {
    res.json(orgData);
  });

  app.all("/api/v1/org-data/", (_, res) => {
    res.setHeader("Allow", "GET");
    throw new MethodNotAllowedError();
  });

  app.use(notFoundHandler);
  app.use(translateBodyParserError);
  app.use(errorMiddleware(logger));

  return app;
}
