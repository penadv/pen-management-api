import createApp from "./app.js";
import { ConfigError, loadConfig } from "./config.js";

let PORT;

try {
  const env = loadConfig(process.env);
  PORT = env?.PORT;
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
const app = createApp();

app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});
