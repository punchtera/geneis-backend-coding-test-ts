import { FastifyInstance } from "fastify";
import { createJobsSchema, jobIdParamSchema } from "../schemas/job.schema.js";
import { jobQueue } from "../services/job-queue.service.js";
import { toJobResponse, toJobListResponse, toJobStatusResponse } from "../mappers/job.mapper.js";

export async function jobRoutes(app: FastifyInstance): Promise<void> {
  // 1. Submit one or many sum jobs. Body is a single { a, b } or an array of them.
  app.post("/jobs", async (request, reply) => {
    const parsed = createJobsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid input", details: parsed.error.flatten() });
    }

    const jobs = parsed.data.map(({ a, b }) => jobQueue.submit(a, b));
    return reply.code(202).send({
      count: jobs.length,
      ids: jobs.map((job) => job.id),
      jobs: jobs.map(toJobResponse),
    });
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
  app.get("/status", async () => {
    return toJobListResponse(jobQueue.list(), jobQueue.stats());
  });

  // 4. Status of a single job.
  app.get("/status/:id", async (request, reply) => {
    const parsed = jobIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid input", details: parsed.error.flatten() });
    }

    const job = jobQueue.get(parsed.data.id);
    if (!job) {
      return reply.code(404).send({ error: "Job not found" });
    }
    return reply.send(toJobStatusResponse(job));
  });

}
