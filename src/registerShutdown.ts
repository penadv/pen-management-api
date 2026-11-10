import { Pool } from "pg";
import type { Server } from "node:http";
import type { Logger } from "pino";

type Exit = (code: number) => void;

export function createShutdown(
  server: Server,
  pool: Pick<Pool, "end">,
  logger: Logger,
  exit: Exit,
  timeoutMs: number,
) {
  let isShuttingDown = false;
  return async function shutdown() {
    if (isShuttingDown) return;

    isShuttingDown = true;
    logger.info("Shutting down");
    const shutdownTimer = setTimeout(() => {
      logger.error("Shutdown timed out, forcing exit");
      exit(1);
    }, timeoutMs);

    try {
      await closeServer();
      await pool.end();
      clearTimeout(shutdownTimer);
      exit(0);
    } catch (error) {
      logger.error({ err: error }, "Something went wrong while shutting down");
      clearTimeout(shutdownTimer);
      exit(1);
    }

    function closeServer() {
      return new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
  };
}

export function registerShutdown(
  server: Server,
  pool: Pool,
  logger: Logger,
  exit: Exit,
  timeoutMs: number,
) {
  const shutdown = createShutdown(server, pool, logger, exit, timeoutMs);
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
