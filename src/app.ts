import express from "express";
import { loggerMiddleware } from "./middleware/loggerMiddleware.js";
import type { Logger } from "pino";
import { errorMiddleware, notFoundHandler } from "./middleware/errors.js";

export default function createApp(logger: Logger) {
  const app = express();

  app.use(loggerMiddleware(logger));
  express.json();

  app.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  app.use(notFoundHandler);
  app.use(errorMiddleware(logger));

  return app;
}
