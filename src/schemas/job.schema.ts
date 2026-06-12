import { z } from "zod";

/** Validates the body of POST /jobs. */
export const createJobSchema = z.object({
  a: z.number({ invalid_type_error: "a must be a number" }).finite(),
  b: z.number({ invalid_type_error: "b must be a number" }).finite(),
});

/** Validates the :id route param of GET /jobs/:id. */
export const jobIdParamSchema = z.object({
  id: z.string().uuid("id must be a valid UUID"),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type JobIdParam = z.infer<typeof jobIdParamSchema>;
