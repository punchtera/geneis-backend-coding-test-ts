import { z } from "zod";

/** A single sum operation: a + b. */
export const createJobSchema = z.object({
  a: z.number({ invalid_type_error: "a must be a number" }).finite(),
  b: z.number({ invalid_type_error: "b must be a number" }).finite(),
});

/**
 * Validates the body of POST /jobs. Accepts either a single pair
 * `{ a, b }` or a queue (array) of pairs `[{ a, b }, ...]`.
 * Normalizes a lone object into a one-element array BEFORE validating,
 * so the route always receives an array and error messages stay clear.
 */
export const createJobsSchema = z.preprocess(
  (input) => (Array.isArray(input) ? input : [input]),
  z.array(createJobSchema).min(1, "provide at least one job"),
);

/** Validates the :id route param of GET /jobs/:id. */
export const jobIdParamSchema = z.object({
  id: z.string().uuid("id must be a valid UUID"),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type JobIdParam = z.infer<typeof jobIdParamSchema>;
