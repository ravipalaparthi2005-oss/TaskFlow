-- TaskFlow Engine — normalized PostgreSQL schema
-- Auto-applied by spring.sql.init (ddl-auto: validate)

CREATE TABLE IF NOT EXISTS scheduled_jobs (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    type          VARCHAR(30)  NOT NULL,
    description   VARCHAR(500),
    priority      VARCHAR(10)  NOT NULL,
    schedule_type VARCHAR(12)  NOT NULL,
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL,
    next_run_at   TIMESTAMPTZ  NOT NULL,
    last_run_at   TIMESTAMPTZ,
    run_count     INTEGER      NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_sched_next ON scheduled_jobs (next_run_at, enabled);

CREATE TABLE IF NOT EXISTS jobs (
    id               BIGSERIAL PRIMARY KEY,
    name             VARCHAR(100) NOT NULL,
    type             VARCHAR(30)  NOT NULL,
    description      VARCHAR(500),
    priority         VARCHAR(10)  NOT NULL,
    status           VARCHAR(12)  NOT NULL,
    created_at       TIMESTAMPTZ  NOT NULL,
    started_at       TIMESTAMPTZ,
    finished_at      TIMESTAMPTZ,
    duration_ms      BIGINT,
    retry_count      INTEGER      NOT NULL DEFAULT 0,
    max_retries      INTEGER      NOT NULL DEFAULT 3,
    failure_reason   VARCHAR(500),
    scheduled_job_id BIGINT REFERENCES scheduled_jobs(id) ON DELETE SET NULL,
    CONSTRAINT chk_status   CHECK (status   IN ('PENDING','PROCESSING','COMPLETED','FAILED')),
    CONSTRAINT chk_priority CHECK (priority IN ('LOW','MEDIUM','HIGH','CRITICAL'))
);
CREATE INDEX IF NOT EXISTS idx_jobs_status            ON jobs (status);
CREATE INDEX IF NOT EXISTS idx_jobs_priority_created  ON jobs (priority, created_at);

CREATE TABLE IF NOT EXISTS job_executions (
    id          BIGSERIAL PRIMARY KEY,
    job_id      BIGINT      NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    status      VARCHAR(12) NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    note        VARCHAR(255)
);
CREATE INDEX IF NOT EXISTS idx_exec_job ON job_executions (job_id);

CREATE TABLE IF NOT EXISTS retry_history (
    id          BIGSERIAL PRIMARY KEY,
    job_id      BIGINT      NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    attempt     INTEGER     NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL,
    reason      VARCHAR(500)
);
CREATE INDEX IF NOT EXISTS idx_retry_job ON retry_history (job_id);
