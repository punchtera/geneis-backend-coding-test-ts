/**
 * Domain model for a sum job and its lifecycle status.
 */

/** The three states a job can be in. */
export enum JobStatus {
  /** Accepted, waiting in the FIFO queue (no free slot yet). */
  PENDING = "PENDING",
  /** Currently executing in one of the concurrent slots. */
  PROCESSING = "PROCESSING",
  /** Terminal state: finished, `result` is available. */
  COMPLETED = "COMPLETED",
}

/** A unit of work: sum `a` + `b`. */
export interface Job {
  id: string;
  a: number;
  b: number;
  status: JobStatus;
  /** The sum; `null` until the job reaches COMPLETED. */
  result: number | null;
  createdAt: Date;
  updatedAt: Date;
}
