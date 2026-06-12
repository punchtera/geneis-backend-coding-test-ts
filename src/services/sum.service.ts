/**
 * The operation. Pure computation only — no knowledge of jobs, queues, or HTTP.
 */

/** Simulated processing time, in milliseconds. */
export const PROCESSING_DELAY_MS = 12000;

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sums two numbers after an artificial delay that simulates real processing.
 */
export async function sum(
  a: number,
  b: number,
  delayMs: number = PROCESSING_DELAY_MS,
): Promise<number> {
  await delay(delayMs);
  return a + b;
}
