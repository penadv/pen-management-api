import createApp from "./app.js";
import { config } from ".q/config.js";

const PORT = config.PORT;
const app = createApp();

app.listen(PORT, () => {
  console.log(`Listening on port ${config.PORT}`);
});
