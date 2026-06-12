# Spec — Concurrent Sum Job Processor

## Goal
A Fastify + TypeScript + Zod service that accepts "sum two numbers" jobs, processes
them asynchronously with a **maximum of 5 concurrent operations**, queues the rest,
and exposes the status/result of each job.

## Functional requirements

### Concurrency model
- The system processes **at most 5 jobs at a time**.
- A submitted job that cannot start immediately (5 already running) waits in a **FIFO queue**.
- When a running job finishes, the next queued job (if any) starts.
- Each operation includes an artificial **delay** to simulate processing time.

### Job lifecycle / status (enum)
`JobStatus` is an enum with three states:

| Status       | Meaning                                                        |
|--------------|----------------------------------------------------------------|
| `PENDING`    | Accepted and waiting in the queue (no free slot yet).          |
| `PROCESSING` | Currently executing in one of the 5 concurrent slots.          |
| `COMPLETED`  | Finished; `result` (the sum) is available.                     |

> Note: "completed" / "finished" refer to the same terminal state -> `COMPLETED`.

## Endpoints

### 1. `POST /jobs` — submit a sum job
Submit two numbers to be summed.

- **Body** (validated with Zod): `{ "a": number, "b": number }`
- **Validation:** both fields required, finite numbers. Invalid input -> `400`.
- **Behavior:** creates a job, enqueues it, returns immediately (non-blocking).
- **Response** `202 Accepted`:
  ```json
  { "id": "uuid", "status": "PENDING", "a": 1, "b": 2, "result": null }
  ```

### 2. `GET /jobs/:id` — status of a single job
- **Params** (Zod): `id` must be a UUID.
- **Response** `200`:
  ```json
  { "id": "uuid", "status": "COMPLETED", "a": 1, "b": 2, "result": 3 }
  ```
  `result` is `null` until the job reaches `COMPLETED`.
- Unknown id -> `404`.

### 3. `GET /jobs` — system / all-jobs status
- Returns every job plus a summary of the runtime state.
- **Response** `200`:
  ```json
  {
    "concurrency": { "limit": 5, "running": 2, "queued": 3 },
    "jobs": [ { "id": "...", "status": "PROCESSING", "a": 1, "b": 2, "result": null } ]
  }
  ```

## Architecture / separation of concerns
Routes are extracted out of `index.ts` into folders. Models live in their own folder.
The **operation** (the sum) is kept separate from the **mapping** (model -> API response).

```
src/
  index.ts                     # bootstrap only: build app, register routes, listen
  models/
    job.model.ts               # Job type + JobStatus enum
  schemas/
    job.schema.ts              # Zod schemas for request validation
  services/
    sum.service.ts             # the operation: sum(a, b) + simulated delay
    job-queue.service.ts       # in-memory store + concurrency limiter (max 5) + FIFO queue
  mappers/
    job.mapper.ts              # Job model -> API response DTO (mapping only)
  routes/
    index.ts                   # registers all route plugins
    health.routes.ts           # GET /health
    job.routes.ts              # POST /jobs, GET /jobs/:id, GET /jobs
```

### Design notes
- **Operation vs mapping:** `sum.service.ts` only computes; `job.mapper.ts` only shapes
  the response. Routes orchestrate, they don't compute or format.
- **Queue service** owns the concurrency limit, the running count, and the FIFO queue.
  It exposes `submit()`, `get(id)`, `list()`, and runtime stats.
- **Validation** happens at the route boundary via Zod before anything touches the queue.

## Out of scope
Persistence (in-memory only), authentication, cancellation, retries.
