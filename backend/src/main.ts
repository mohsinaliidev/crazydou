import { createServer } from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { attachRealtime } from "./realtime/hub.js";
import { disconnectPrisma } from "./database/prisma.js";

const app = createApp();
const server = createServer(app);

attachRealtime(server);

server.listen(env.PORT, () => {
  console.log(`Crazydou API running at http://localhost:${env.PORT}${env.API_PREFIX}`);
  console.log(`Swagger docs available at http://localhost:${env.PORT}/api/docs`);
});

async function shutdown() {
  server.close();
  await disconnectPrisma();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
