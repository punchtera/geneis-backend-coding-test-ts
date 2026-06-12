import { Job, JobStatus } from "../models/job.model.js";
import { ConcurrencyStats } from "../services/job-queue.service.js";

/** Public shape of a job returned by the API (no internal timestamps). */
export interface JobResponse {
  id: string;
  status: JobStatus;
  a: number;
  b: number;
  result: number | null;
}

export interface JobListResponse {
  concurrency: ConcurrencyStats;
  jobs: JobResponse[];
}

/** Maps a domain Job to its API representation. Mapping only — no logic. */
export function toJobResponse(job: Job): JobResponse {
  return {
    id: job.id,
    status: job.status,
    a: job.a,
    b: job.b,
    result: job.result,
  };
}

export function toJobListResponse(
  jobs: Job[],
  concurrency: ConcurrencyStats,
): JobListResponse {
  return { concurrency, jobs: jobs.map(toJobResponse) };
}

export function toJobStatusResponse(job: Job): Pick<JobResponse, "id" | "status"> {
  return {
    id: job.id,
    status: job.status,
  };
}
