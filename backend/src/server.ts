import app from "./app.js";
import { env } from "./config/env.js";


app.listen(env.PORT, () => {
  console.log(`CareLink Ai backend running on http://localhost:${env.PORT}`);
});