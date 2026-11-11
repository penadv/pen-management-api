import createApp from "./app.js";
import { ConfigError, loadConfig, type Config } from "./config.js";
import { createPool } from "./db.js";
import { createLogger } from "./logger.js";
import { HealthRepository } from "./repository/HealthRepository.js";
import { registerShutdown } from "./registerShutdown.js";

let PORT: number;
let env: Config;

try {
  env = loadConfig(process.env);
  PORT = env.PORT;
} catch (error) {
  if (error instanceof ConfigError) {
    console.error("Invalid environment configuration:");
    for (const issue of error.issues) {
      console.error(`  ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }
  throw error;
}

const logger = createLogger(env);
const pool = createPool(env, logger);
const healthRepo = new HealthRepository(pool);

const app = createApp(logger, healthRepo);

const server = app.listen(PORT, (error) => {
  if (error) {
    console.error(`Failed to listen on port ${PORT}:`, error);
    process.exit(1);
  }
  console.log(`Listening on port ${PORT}`);
});

registerShutdown(server, pool, logger, process.exit, 8000);
