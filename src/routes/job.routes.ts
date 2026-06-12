import { FastifyInstance } from "fastify";
import { createJobSchema, jobIdParamSchema } from "../schemas/job.schema.js";
import { jobQueue } from "../services/job-queue.service.js";
import { toJobResponse, toJobListResponse } from "../mappers/job.mapper.js";

export async function jobRoutes(app: FastifyInstance): Promise<void> {
  // 1. Submit a sum job.
  app.post("/jobs", async (request, reply) => {
    const parsed = createJobSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid input", details: parsed.error.flatten() });
    }

    const { a, b } = parsed.data;
    const job = jobQueue.submit(a, b);
    return reply.code(202).send(toJobResponse(job));
  });

  // 2. Status of a single job.
  app.get("/jobs/:id", async (request, reply) => {
    const parsed = jobIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid input", details: parsed.error.flatten() });
    }

    const job = jobQueue.get(parsed.data.id);
    if (!job) {
      return reply.code(404).send({ error: "Job not found" });
    }
    return reply.send(toJobResponse(job));
  });

  // 3. System / all-jobs status.
  app.get("/jobs", async () => {
    return toJobListResponse(jobQueue.list(), jobQueue.stats());
  });
}
