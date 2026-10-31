import createApp from "./app.js";
import { ConfigError, loadConfig, type Config } from "./config.js";
import { createLogger } from "./logger.js";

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

const app = createApp(logger);

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Failed to listen on port ${PORT}:`, error);
    process.exit(1);
  }
  console.log(`Listening on port ${PORT}`);
});
