# TaskFlow Engine — Intelligent Job Processing Platform

A backend-focused job processing platform for submitting, scheduling, tracking and
recovering background jobs. It demonstrates **asynchronous processing**, a
**producer–consumer worker**, **job lifecycle management**, **fault-tolerant retries**,
**cron scheduling**, and an **engineering operations dashboard**.

## Tech Stack
- **Backend:** Java 17, Spring Boot 3 (Web, Data JPA, Validation, Scheduling)
- **Database:** PostgreSQL (normalized schema, indexes, constraints)
- **Frontend:** React 19 + TypeScript + Tailwind CSS (TanStack Start), Recharts
- **Deployment:** Docker + Docker Compose

> The live web preview ships with an in-browser simulation of the engine
> (`src/lib/taskflow/`) so the producer–consumer, retry and scheduling behaviour
> can be demonstrated without a running backend. The authoritative implementation
> is the Spring Boot service in [`/backend`](./backend).

## Core Features
1. **Job Submission** — name, type (Report / File / Email), description, priority.
2. **Priority-Based Processing** — the worker drains the PENDING queue strictly by
   priority (CRITICAL → HIGH → MEDIUM → LOW), then FIFO within a priority tier.
3. **Background Processing Engine** — polling worker tracks start/end time and
   duration. (Producer–Consumer)
4. **Execution History** — every job records created / started / completed times and
   retry count, plus a full lifecycle timeline on the job detail page.
5. **Worker Processing Logs** — operational log stream per job (Job Received →
   Processing Started → Retry Attempt N → Processing Completed / Job Failed).
6. **Automatic Retry** — transient failures retry up to 3 times with retry history;
   marked FAILED after max attempts.
7. **Scheduled Jobs** — Run Once / Daily / Weekly via Spring `@Scheduled` cron.
8. **Analytics Dashboard** — totals, success rate, avg processing time, throughput
   trends and scheduled execution metrics.

## Run with Docker (full stack: frontend + backend + DB)
```bash
docker compose up --build
# Frontend UI:  http://localhost:3000
# Backend API:  http://localhost:8080
# PostgreSQL:   localhost:5432  (taskflow/taskflow)
```
The application is fully Dockerized for consistent deployment and execution across
environments — a multi-stage `Dockerfile` for the frontend and backend each, plus a
`docker-compose.yml` orchestrating all three services.

## Run the frontend (this repo)
```bash
bun install
bun run dev   # http://localhost:5173
```

## REST API
| Method | Endpoint                         | Description                       |
|--------|----------------------------------|-----------------------------------|
| POST   | `/api/jobs`                      | Submit a new job                  |
| GET    | `/api/jobs`                      | List all jobs                     |
| GET    | `/api/jobs/{id}`                 | Job details + history             |
| POST   | `/api/jobs/{id}/retry`           | Re-queue a FAILED job             |
| GET    | `/api/jobs/metrics`              | Dashboard metrics                 |
| POST   | `/api/scheduled-jobs`            | Create a scheduled job            |
| GET    | `/api/scheduled-jobs`            | List scheduled jobs               |
| PATCH  | `/api/scheduled-jobs/{id}/toggle`| Enable / pause a schedule         |
| DELETE | `/api/scheduled-jobs/{id}`       | Delete a schedule                 |

See [`docs/API.md`](./docs/API.md) and [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

## Database Schema
`jobs`, `job_executions`, `retry_history`, `scheduled_jobs` — normalized with
foreign keys, check constraints and indexes. See
[`backend/src/main/resources/schema.sql`](./backend/src/main/resources/schema.sql).

## System Design Concepts
Asynchronous processing · Producer–Consumer · Job lifecycle management ·
Scheduling systems · Fault tolerance & retry strategies · Relational schema
design · REST API design · Containerization.
