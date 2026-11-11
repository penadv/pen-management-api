import { Pool } from "pg";
import type { Config } from "./config.js";
import type { Logger } from "pino";

export function createPool(config: Config, logger: Logger) {
  const connectionString = config.DATABASE_URL;

  const pool = new Pool({
    connectionString,
  });
  pool.on("error", (error) => {
    logger.error({ err: error }, "DB pool error");
  });

  return pool;
}
