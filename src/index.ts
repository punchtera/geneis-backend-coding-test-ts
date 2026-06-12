import Fastify from "fastify";
import { registerRoutes } from "./routes/index.js";

async function main(): Promise<void> {
  const app = Fastify({ logger: true });
  await registerRoutes(app);
  await app.listen({ port: 3000 });
  console.log("Listening on :3000");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
