import app from "./app.js";
import { assertConfig, config } from "./config/env.js";

assertConfig();

app.listen(config.port, () => {
  console.log(`SangConnect sur http://localhost:${config.port}`);
  console.log(`Documentation Swagger : http://localhost:${config.port}/api-docs`);
});
