import pino from "pino";
import type { Config } from "./config.js";

export function createLogger(config: Config) {
  const logger = pino({
    level: config.LOG_LEVEL,
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
      },
    },
  });

  return logger;
}
