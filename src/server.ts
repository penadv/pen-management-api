import createApp from "./app.js";
import { config } from "./validation/config.js";

const PORT = config.PORT;
const app = createApp();

app.listen(PORT, () => {
  console.log("Server is running!");
});
