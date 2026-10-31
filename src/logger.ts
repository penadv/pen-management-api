import pino, { type LoggerOptions } from "pino";
import type { Config } from "./config.js";

export function createLogger(config: Config) {
  const options = buildLoggerOptions(config);
  return pino(options);
}

function buildLoggerOptions(config: Config): LoggerOptions {
  const level = config.NODE_ENV === "test" ? "silent" : config.LOG_LEVEL;

  if (config.NODE_ENV === "development") {
    return {
      level,
      transport: { target: "pino-pretty", options: { colorize: true } },
    };
  }

  return { level };
}
