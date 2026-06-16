# Architecture

```text
                ┌─────────────────────────────────────────────┐
                │  React + TypeScript + Tailwind (TanStack)    │
                │  Dashboard · Create · Jobs · Scheduled · BI  │
                └───────────────┬─────────────────────────────┘
                                │ REST / JSON
                ┌───────────────▼─────────────────────────────┐
                │              Spring Boot API                 │
                │  Controllers → Services → Repositories       │
                │  DTOs · Bean Validation · @RestControllerAdvice
                └───────┬───────────────────────┬─────────────┘
        produces jobs   │                       │  reads/writes
                 ┌──────▼──────┐         ┌───────▼────────┐
                 │  JobService │         │ ScheduleService│
                 │ (Producer)  │         │  @Scheduled    │
                 └──────┬──────┘         └───────┬────────┘
        enqueue PENDING │                        │ dispatch due
                 ┌──────▼────────────────────────▼────────┐
                 │            PostgreSQL queue             │
                 │  jobs · job_executions · retry_history  │
                 │            scheduled_jobs               │
                 └──────────────────┬──────────────────────┘
                       poll PENDING  │
                 ┌──────────────────▼──────────────────────┐
                 │      JobWorker (Consumer, @Scheduled)    │
                 │  priority+FIFO · lifecycle · retry x3    │
                 └──────────────────────────────────────────┘
```

## Producer–Consumer
- **Producer:** `JobService.submit()` validates input and inserts a `PENDING` job.
- **Consumer:** `JobWorker.poll()` runs on a fixed delay, selects PENDING jobs by
  priority then created-at, transitions them to `PROCESSING`, executes, then
  `COMPLETED` or retry/`FAILED`. The DB acts as the durable queue (no Kafka/Redis).

## Lifecycle
`PENDING → PROCESSING → COMPLETED | FAILED`. Every transition appends a row to
`job_executions` (status history); each failed attempt appends to `retry_history`.

## Fault Tolerance
On failure the worker re-queues the job until `retry_count == max_retries (3)`,
then marks it `FAILED` with a `failure_reason`. Manual re-queue via `/retry`.

## Scheduling
`ScheduleService.dispatchDue()` (`@Scheduled` cron) finds enabled schedules whose
`next_run_at` has passed, enqueues a job, advances `next_run_at` (Daily/Weekly) or
disables Run-Once schedules.

## Layers
Controller (HTTP) → Service (business logic, `@Transactional`) → Repository (JPA)
→ Entity. DTOs isolate the API contract; `GlobalExceptionHandler` standardizes errors.
```
