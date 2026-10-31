import express from "express";
import { loggerMiddleware } from "./middleware/loggerMiddleware.js";
import type { Logger } from "pino";
import {
  errorMiddleware,
  notFoundHandler,
  translateBodyParserError,
} from "./middleware/errors.js";

export default function createApp(logger: Logger) {
  const app = express();

  app.use(loggerMiddleware(logger));
  app.use(express.json());

  app.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  app.use(notFoundHandler);
  app.use(translateBodyParserError);
  app.use(errorMiddleware(logger));

  return app;
}
