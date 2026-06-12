import { FastifyInstance } from "fastify";
import { healthRoutes } from "./health.routes.js";
import { jobRoutes } from "./job.routes.js";

/** Registers every route plugin on the app. */
export async function registerRoutes(app: FastifyInstance): Promise<void> {
  await app.register(healthRoutes);
  await app.register(jobRoutes);
}
