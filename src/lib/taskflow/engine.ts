// TaskFlow Engine — in-browser job processing engine.
//
// This mirrors the Spring Boot worker semantics so the live preview demonstrates
// the same producer–consumer architecture, lifecycle, retry and scheduling logic
// implemented on the Java backend (see /backend). State persists in localStorage.

import {
  Job,
  JobType,
  Priority,
  ScheduledJob,
  ScheduleType,
  WorkerLog,
  PRIORITY_WEIGHT,
} from "./types";

const STORAGE_KEY = "taskflow.state.v2";
const TICK_MS = 1200;

interface EngineState {
  jobs: Job[];
  scheduled: ScheduledJob[];
}

type Listener = () => void;

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function nextRun(scheduleType: ScheduleType, from = Date.now()): number {
  switch (scheduleType) {
    case "DAILY":
      return from + 24 * 60 * 60 * 1000;
    case "WEEKLY":
      return from + 7 * 24 * 60 * 60 * 1000;
    case "RUN_ONCE":
    default:
      return from;
  }
}

// Demo-friendly compression so "daily/weekly" cadence is visible quickly in preview.
function demoNextRun(scheduleType: ScheduleType, from = Date.now()): number {
  switch (scheduleType) {
    case "DAILY":
      return from + 45 * 1000;
    case "WEEKLY":
      return from + 90 * 1000;
    case "RUN_ONCE":
    default:
      return from + 4 * 1000;
  }
}

class TaskFlowEngine {
  private state: EngineState = { jobs: [], scheduled: [] };
  private listeners = new Set<Listener>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private snapshot: EngineState | null = null;

  init() {
    if (typeof window === "undefined") return;
    if (this.timer) return;
    this.load();
    if (this.state.jobs.length === 0 && this.state.scheduled.length === 0) {
      this.seed();
    }
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  private load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) this.state = JSON.parse(raw);
    } catch {
      /* ignore */
    }
  }

  private persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* ignore */
    }
    this.snapshot = null;
    this.emit();
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  getSnapshot = (): EngineState => {
    if (!this.snapshot) this.snapshot = { jobs: this.state.jobs, scheduled: this.state.scheduled };
    return this.snapshot;
  };

  // ── Producer: submit a job into the queue ────────────────────────────────
  submitJob(input: {
    name: string;
    type: JobType;
    description: string;
    priority: Priority;
    maxRetries?: number;
    scheduledJobId?: string;
  }): Job {
    const now = Date.now();
    const job: Job = {
      id: uid("job"),
      name: input.name,
      type: input.type,
      description: input.description,
      priority: input.priority,
      status: "PENDING",
      createdAt: now,
      retryCount: 0,
      maxRetries: input.maxRetries ?? 3,
      statusHistory: [{ status: "PENDING", at: now, note: "Job enqueued" }],
      retryHistory: [],
      logs: [{ at: now, level: "INFO", message: "Job Received — enqueued into priority queue" }],
      scheduledJobId: input.scheduledJobId,
    };
    this.state.jobs = [job, ...this.state.jobs];
    this.persist();
    return job;
  }

  createScheduledJob(input: {
    name: string;
    type: JobType;
    description: string;
    priority: Priority;
    scheduleType: ScheduleType;
  }): ScheduledJob {
    const now = Date.now();
    const sj: ScheduledJob = {
      id: uid("sch"),
      name: input.name,
      type: input.type,
      description: input.description,
      priority: input.priority,
      scheduleType: input.scheduleType,
      enabled: true,
      createdAt: now,
      nextRunAt: demoNextRun(input.scheduleType, now),
      runCount: 0,
      executions: [],
    };
    this.state.scheduled = [sj, ...this.state.scheduled];
    this.persist();
    return sj;
  }

  toggleScheduled(id: string) {
    this.state.scheduled = this.state.scheduled.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s,
    );
    this.persist();
  }

  deleteScheduled(id: string) {
    this.state.scheduled = this.state.scheduled.filter((s) => s.id !== id);
    this.persist();
  }

  retryJobManually(id: string) {
    this.state.jobs = this.state.jobs.map((j) => {
      if (j.id !== id || j.status !== "FAILED") return j;
      const now = Date.now();
      return {
        ...j,
        status: "PENDING",
        startedAt: undefined,
        finishedAt: undefined,
        durationMs: undefined,
        failureReason: undefined,
        statusHistory: [...j.statusHistory, { status: "PENDING", at: now, note: "Manual re-queue" }],
        logs: [...j.logs, log(now, "INFO", "Job Received — manual re-queue requested")],
      };
    });
    this.persist();
  }

  clearAll() {
    this.state = { jobs: [], scheduled: [] };
    this.persist();
  }

  reseed() {
    this.state = { jobs: [], scheduled: [] };
    this.seed();
  }

  // ── Consumer: the worker tick ────────────────────────────────────────────
  private tick() {
    const now = Date.now();
    let changed = false;

    // 1) Scheduler: dispatch due scheduled jobs into the queue.
    this.state.scheduled = this.state.scheduled.map((s) => {
      if (!s.enabled || now < s.nextRunAt) return s;
      this.state.jobs = [
        this.buildScheduledRun(s, now),
        ...this.state.jobs,
      ];
      changed = true;
      const updated: ScheduledJob = {
        ...s,
        lastRunAt: now,
        runCount: s.runCount + 1,
        executions: [now, ...s.executions].slice(0, 50),
        nextRunAt: demoNextRun(s.scheduleType, now),
        enabled: s.scheduleType === "RUN_ONCE" ? false : s.enabled,
      };
      return updated;
    });

    // 2) Finish in-flight processing jobs.
    this.state.jobs = this.state.jobs.map((j) => {
      if (j.status !== "PROCESSING") return j;
      if (j.finishedAt && now < j.finishedAt) return j;
      changed = true;
      return this.completeOrFail(j, now);
    });

    // 3) Pick the next PENDING job by priority then FIFO (single worker).
    const inflight = this.state.jobs.some((j) => j.status === "PROCESSING");
    if (!inflight) {
      const pending = this.state.jobs
        .filter((j) => j.status === "PENDING")
        .sort(
          (a, b) =>
            PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] ||
            a.createdAt - b.createdAt,
        );
      const next = pending[0];
      if (next) {
        const duration = 2500 + Math.random() * 4000;
        this.state.jobs = this.state.jobs.map((j) =>
          j.id === next.id
            ? {
                ...j,
                status: "PROCESSING",
                startedAt: now,
                finishedAt: now + duration,
                statusHistory: [
                  ...j.statusHistory,
                  { status: "PROCESSING", at: now, note: "Picked up by worker" },
                ],
                logs: [
                  ...j.logs,
                  log(now, "INFO", `Processing Started — priority=${j.priority}`),
                ],
              }
            : j,
        );
        changed = true;
      }
    }

    if (changed) this.persist();
  }

  private buildScheduledRun(s: ScheduledJob, now: number): Job {
    return {
      id: uid("job"),
      name: `${s.name}`,
      type: s.type,
      description: s.description,
      priority: s.priority,
      status: "PENDING",
      createdAt: now,
      retryCount: 0,
      maxRetries: 3,
      statusHistory: [{ status: "PENDING", at: now, note: "Dispatched by scheduler" }],
      retryHistory: [],
      logs: [log(now, "INFO", "Job Received — dispatched by scheduler")],
      scheduledJobId: s.id,
    };
  }

  private completeOrFail(j: Job, now: number): Job {
    // ~22% chance of transient failure to exercise the retry path.
    const failed = Math.random() < 0.22;
    const startedAt = j.startedAt ?? now;
    const durationMs = now - startedAt;

    if (!failed) {
      return {
        ...j,
        status: "COMPLETED",
        finishedAt: now,
        durationMs,
        statusHistory: [
          ...j.statusHistory,
          { status: "COMPLETED", at: now, note: "Processed successfully" },
        ],
        logs: [
          ...j.logs,
          log(now, "INFO", `Processing Completed in ${durationMs}ms`),
        ],
      };
    }

    const reason = pickFailure();
    if (j.retryCount < j.maxRetries) {
      const attempt = j.retryCount + 1;
      return {
        ...j,
        status: "PENDING",
        startedAt: undefined,
        finishedAt: undefined,
        retryCount: attempt,
        failureReason: reason,
        retryHistory: [...j.retryHistory, { attempt, at: now, reason }],
        statusHistory: [
          ...j.statusHistory,
          { status: "FAILED", at: now, note: `Attempt ${attempt} failed: ${reason}` },
          { status: "PENDING", at: now + 1, note: `Re-queued for retry ${attempt}/${j.maxRetries}` },
        ],
        logs: [
          ...j.logs,
          log(now, "WARN", `Processing failed: ${reason}`),
          log(now + 1, "INFO", `Retry Attempt ${attempt} — re-queued (${attempt}/${j.maxRetries})`),
        ],
      };
    }

    return {
      ...j,
      status: "FAILED",
      finishedAt: now,
      durationMs,
      failureReason: reason,
      statusHistory: [
        ...j.statusHistory,
        { status: "FAILED", at: now, note: `Max retries reached: ${reason}` },
      ],
      logs: [
        ...j.logs,
        log(now, "ERROR", `Job Failed — max retries reached: ${reason}`),
      ],
    };
  }

  private seed() {
    const now = Date.now();
    const samples: Array<Partial<Job> & { ageMin: number }> = [
      { name: "Q2 Revenue Report", type: "REPORT_GENERATION", priority: "HIGH", status: "COMPLETED", ageMin: 240 },
      { name: "Nightly Invoice Batch", type: "FILE_PROCESSING", priority: "MEDIUM", status: "COMPLETED", ageMin: 180 },
      { name: "Welcome Email Blast", type: "EMAIL_PROCESSING", priority: "LOW", status: "FAILED", ageMin: 150 },
      { name: "Compliance Export", type: "REPORT_GENERATION", priority: "CRITICAL", status: "COMPLETED", ageMin: 90 },
      { name: "CSV Ingestion - Vendors", type: "FILE_PROCESSING", priority: "MEDIUM", status: "COMPLETED", ageMin: 60 },
      { name: "Password Reset Queue", type: "EMAIL_PROCESSING", priority: "HIGH", status: "COMPLETED", ageMin: 30 },
    ];
    this.state.jobs = samples.map((s, i) => {
      const created = now - s.ageMin! * 60 * 1000;
      const started = created + 4000;
      const finished = started + 3000 + i * 400;
      const failed = s.status === "FAILED";
      return {
        id: uid("job"),
        name: s.name!,
        type: s.type!,
        description: "Seed job demonstrating historical activity.",
        priority: s.priority!,
        status: s.status!,
        createdAt: created,
        startedAt: started,
        finishedAt: finished,
        durationMs: finished - started,
        retryCount: failed ? 3 : 0,
        maxRetries: 3,
        failureReason: failed ? "SMTP gateway timeout" : undefined,
        statusHistory: [
          { status: "PENDING", at: created, note: "Job enqueued" },
          { status: "PROCESSING", at: started, note: "Picked up by worker" },
          { status: s.status!, at: finished, note: failed ? "Max retries reached" : "Processed successfully" },
        ],
        retryHistory: failed
          ? [1, 2, 3].map((a) => ({ attempt: a, at: started + a * 800, reason: "SMTP gateway timeout" }))
          : [],
        logs: failed
          ? [
              log(created, "INFO", "Job Received — enqueued into priority queue"),
              log(started, "INFO", `Processing Started — priority=${s.priority}`),
              log(started + 800, "WARN", "Retry Attempt 1 — SMTP gateway timeout"),
              log(started + 1600, "WARN", "Retry Attempt 2 — SMTP gateway timeout"),
              log(started + 2400, "WARN", "Retry Attempt 3 — SMTP gateway timeout"),
              log(finished, "ERROR", "Job Failed — max retries reached: SMTP gateway timeout"),
            ]
          : [
              log(created, "INFO", "Job Received — enqueued into priority queue"),
              log(started, "INFO", `Processing Started — priority=${s.priority}`),
              log(finished, "INFO", `Processing Completed in ${finished - started}ms`),
            ],
      } as Job;
    });

    this.state.scheduled = [
      this.mkSchedule("Daily Ops Digest", "REPORT_GENERATION", "DAILY", "HIGH"),
      this.mkSchedule("Weekly Backup Export", "FILE_PROCESSING", "WEEKLY", "MEDIUM"),
    ];
    this.persist();
  }

  private mkSchedule(name: string, type: JobType, scheduleType: ScheduleType, priority: Priority): ScheduledJob {
    const now = Date.now();
    return {
      id: uid("sch"),
      name,
      type,
      description: "Seed scheduled job.",
      priority,
      scheduleType,
      enabled: true,
      createdAt: now,
      nextRunAt: demoNextRun(scheduleType, now),
      lastRunAt: now - 60 * 60 * 1000,
      runCount: 3,
      executions: [now - 60 * 60 * 1000, now - 2 * 60 * 60 * 1000],
    };
  }
}

const FAILURES = [
  "SMTP gateway timeout",
  "Downstream service 503",
  "Temporary disk pressure",
  "Database deadlock detected",
  "Upstream rate limit exceeded",
];
function pickFailure(): string {
  return FAILURES[Math.floor(Math.random() * FAILURES.length)];
}

function log(at: number, level: WorkerLog["level"], message: string): WorkerLog {
  return { at, level, message };
}

export const engine = new TaskFlowEngine();
export { nextRun };
