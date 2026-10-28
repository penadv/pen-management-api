import express from "express";
import { loggerMiddleware } from "./middleware/loggerMiddleware.js";
import type { Logger } from "pino";

export default function createApp(logger: Logger) {
  const app = express();
  app.use(loggerMiddleware(logger));
  app.get("/health", (_, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
