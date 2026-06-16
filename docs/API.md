# API Documentation

Base URL: `http://localhost:8080`

## Create Job
`POST /api/jobs`
```json
{ "name": "Q3 Revenue Report", "type": "REPORT_GENERATION",
  "description": "Quarterly figures", "priority": "HIGH" }
```
`type`: `REPORT_GENERATION | FILE_PROCESSING | EMAIL_PROCESSING`
`priority`: `LOW | MEDIUM | HIGH | CRITICAL`
→ `201 Created` with the job (status `PENDING`).

## List Jobs — `GET /api/jobs`
→ `200` array of jobs (newest first).

## Job Details — `GET /api/jobs/{id}`
→ `200` job with `statusHistory` and `retryHistory`. `404` if missing.

## Retry Job — `POST /api/jobs/{id}/retry`
Re-queues a `FAILED` job. `409` if the job is not FAILED.

## Metrics — `GET /api/jobs/metrics`
```json
{ "total": 42, "pending": 3, "processing": 1, "completed": 35, "failed": 3,
  "scheduled": 2, "successRate": 92.1, "avgDurationMs": 3120.5 }
```

## Scheduled Jobs
- `POST /api/scheduled-jobs` — body adds `scheduleType: RUN_ONCE | DAILY | WEEKLY`.
- `GET /api/scheduled-jobs` — list.
- `PATCH /api/scheduled-jobs/{id}/toggle` — enable/pause.
- `DELETE /api/scheduled-jobs/{id}` — remove.

## Error envelope
```json
{ "timestamp": "2026-06-13T10:00:00Z", "status": 404,
  "error": "Not Found", "message": "Job 99 not found" }
```
