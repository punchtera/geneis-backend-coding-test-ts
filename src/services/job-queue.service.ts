import { randomUUID } from "node:crypto";
import { Job, JobStatus } from "../models/job.model.js";
import { sum } from "./sum.service.js";

/** Max number of jobs processed at the same time. */
export const CONCURRENCY_LIMIT = 5;

export interface ConcurrencyStats {
  limit: number;
  running: number;
  queued: number;
}

/**
 * In-memory job store with a concurrency limiter.
 *
 * Owns the lifecycle: PENDING (in queue) -> PROCESSING (one of N slots) -> COMPLETED.
 * Beyond `CONCURRENCY_LIMIT` running jobs, new jobs wait in a FIFO queue and are
 * drained as slots free up.
 */
export class JobQueueService {
  private readonly jobs = new Map<string, Job>();
  private readonly queue: string[] = [];
  private running = 0;

  constructor(private readonly limit: number = CONCURRENCY_LIMIT) {}

  /** Creates a job, enqueues it, and returns immediately (non-blocking). */
  submit(a: number, b: number): Job {
    const now = new Date();
    const job: Job = {
      id: randomUUID(),
      a,
      b,
      status: JobStatus.PENDING,
      result: null,
      createdAt: now,
      updatedAt: now,
    };

    this.jobs.set(job.id, job);
    this.queue.push(job.id);
    // Try to start it now; if no slot is free it stays PENDING in the queue.
    this.drain();
    return job;
  }

  get(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  list(): Job[] {
    return [...this.jobs.values()];
  }

  stats(): ConcurrencyStats {
    return { limit: this.limit, running: this.running, queued: this.queue.length };
  }

  /** Starts queued jobs while there is spare capacity. */
  private drain(): void {
    while (this.running < this.limit && this.queue.length > 0) {
      const id = this.queue.shift()!;
      const job = this.jobs.get(id);
      if (!job) continue;
      void this.process(job);
    }
  }

  private async process(job: Job): Promise<void> {
    this.running++;
    this.transition(job, JobStatus.PROCESSING);
    try {
      job.result = await sum(job.a, job.b);
      this.transition(job, JobStatus.COMPLETED);
    } finally {
      this.running--;
      // A slot just freed up — pull in the next queued job(s).
      this.drain();
    }
  }

  private transition(job: Job, status: JobStatus): void {
    job.status = status;
    job.updatedAt = new Date();
  }
}

/** Shared singleton used by the routes. */
export const jobQueue = new JobQueueService();
