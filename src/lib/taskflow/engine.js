import { PRIORITY_WEIGHT } from "./types";
const STORAGE_KEY = "taskflow.state.v2";
const TICK_MS = 1200;
function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
function nextRun(scheduleType, from = Date.now()) {
  switch (scheduleType) {
    case "DAILY":
      return from + 24 * 60 * 60 * 1e3;
    case "WEEKLY":
      return from + 7 * 24 * 60 * 60 * 1e3;
    case "RUN_ONCE":
    default:
      return from;
  }
}
function demoNextRun(scheduleType, from = Date.now()) {
  switch (scheduleType) {
    case "DAILY":
      return from + 45 * 1e3;
    case "WEEKLY":
      return from + 90 * 1e3;
    case "RUN_ONCE":
    default:
      return from + 4 * 1e3;
  }
}
class TaskFlowEngine {
  state = { jobs: [], scheduled: [] };
  listeners = new Set();
  timer = null;
  snapshot = null;
  init() {
    if (typeof window === "undefined") return;
    if (this.timer) return;
    this.load();
    if (this.state.jobs.length === 0 && this.state.scheduled.length === 0) {
      this.seed();
    }
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) this.state = JSON.parse(raw);
    } catch {
      /* ignore */
    }
  }
  persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* ignore */
    }
    this.snapshot = null;
    this.emit();
  }
  emit() {
    this.listeners.forEach((l) => l());
  }
  subscribe = (l) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getSnapshot = () => {
    if (!this.snapshot) this.snapshot = { jobs: this.state.jobs, scheduled: this.state.scheduled };
    return this.snapshot;
  };
  // ── Producer: submit a job into the queue ────────────────────────────────
  submitJob(input) {
    const now = Date.now();
    const job = {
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
      logs: [
        { at: now, level: "INFO", message: "Job Received \u2014 enqueued into priority queue" },
      ],
      scheduledJobId: input.scheduledJobId,
    };
    this.state.jobs = [job, ...this.state.jobs];
    this.persist();
    return job;
  }
  createScheduledJob(input) {
    const now = Date.now();
    const sj = {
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
  toggleScheduled(id) {
    this.state.scheduled = this.state.scheduled.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s,
    );
    this.persist();
  }
  deleteScheduled(id) {
    this.state.scheduled = this.state.scheduled.filter((s) => s.id !== id);
    this.persist();
  }
  retryJobManually(id) {
    this.state.jobs = this.state.jobs.map((j) => {
      if (j.id !== id || j.status !== "FAILED") return j;
      const now = Date.now();
      return {
        ...j,
        status: "PENDING",
        startedAt: void 0,
        finishedAt: void 0,
        durationMs: void 0,
        failureReason: void 0,
        statusHistory: [
          ...j.statusHistory,
          { status: "PENDING", at: now, note: "Manual re-queue" },
        ],
        logs: [...j.logs, log(now, "INFO", "Job Received \u2014 manual re-queue requested")],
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
  tick() {
    const now = Date.now();
    let changed = false;
    this.state.scheduled = this.state.scheduled.map((s) => {
      if (!s.enabled || now < s.nextRunAt) return s;
      this.state.jobs = [this.buildScheduledRun(s, now), ...this.state.jobs];
      changed = true;
      const updated = {
        ...s,
        lastRunAt: now,
        runCount: s.runCount + 1,
        executions: [now, ...s.executions].slice(0, 50),
        nextRunAt: demoNextRun(s.scheduleType, now),
        enabled: s.scheduleType === "RUN_ONCE" ? false : s.enabled,
      };
      return updated;
    });
    this.state.jobs = this.state.jobs.map((j) => {
      if (j.status !== "PROCESSING") return j;
      if (j.finishedAt && now < j.finishedAt) return j;
      changed = true;
      return this.completeOrFail(j, now);
    });
    const inflight = this.state.jobs.some((j) => j.status === "PROCESSING");
    if (!inflight) {
      const pending = this.state.jobs
        .filter((j) => j.status === "PENDING")
        .sort(
          (a, b) =>
            PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || a.createdAt - b.createdAt,
        );
      const next = pending[0];
      if (next) {
        const duration = 2500 + Math.random() * 4e3;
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
                  log(now, "INFO", `Processing Started \u2014 priority=${j.priority}`),
                ],
              }
            : j,
        );
        changed = true;
      }
    }
    if (changed) this.persist();
  }
  buildScheduledRun(s, now) {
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
      logs: [log(now, "INFO", "Job Received \u2014 dispatched by scheduler")],
      scheduledJobId: s.id,
    };
  }
  completeOrFail(j, now) {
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
        logs: [...j.logs, log(now, "INFO", `Processing Completed in ${durationMs}ms`)],
      };
    }
    const reason = pickFailure();
    if (j.retryCount < j.maxRetries) {
      const attempt = j.retryCount + 1;
      return {
        ...j,
        status: "PENDING",
        startedAt: void 0,
        finishedAt: void 0,
        retryCount: attempt,
        failureReason: reason,
        retryHistory: [...j.retryHistory, { attempt, at: now, reason }],
        statusHistory: [
          ...j.statusHistory,
          { status: "FAILED", at: now, note: `Attempt ${attempt} failed: ${reason}` },
          {
            status: "PENDING",
            at: now + 1,
            note: `Re-queued for retry ${attempt}/${j.maxRetries}`,
          },
        ],
        logs: [
          ...j.logs,
          log(now, "WARN", `Processing failed: ${reason}`),
          log(
            now + 1,
            "INFO",
            `Retry Attempt ${attempt} \u2014 re-queued (${attempt}/${j.maxRetries})`,
          ),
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
      logs: [...j.logs, log(now, "ERROR", `Job Failed \u2014 max retries reached: ${reason}`)],
    };
  }
  seed() {
    const now = Date.now();
    const samples = [
      {
        name: "Q2 Revenue Report",
        type: "REPORT_GENERATION",
        priority: "HIGH",
        status: "COMPLETED",
        ageMin: 240,
      },
      {
        name: "Nightly Invoice Batch",
        type: "FILE_PROCESSING",
        priority: "MEDIUM",
        status: "COMPLETED",
        ageMin: 180,
      },
      {
        name: "Welcome Email Blast",
        type: "EMAIL_PROCESSING",
        priority: "LOW",
        status: "FAILED",
        ageMin: 150,
      },
      {
        name: "Compliance Export",
        type: "REPORT_GENERATION",
        priority: "CRITICAL",
        status: "COMPLETED",
        ageMin: 90,
      },
      {
        name: "CSV Ingestion - Vendors",
        type: "FILE_PROCESSING",
        priority: "MEDIUM",
        status: "COMPLETED",
        ageMin: 60,
      },
      {
        name: "Password Reset Queue",
        type: "EMAIL_PROCESSING",
        priority: "HIGH",
        status: "COMPLETED",
        ageMin: 30,
      },
    ];
    this.state.jobs = samples.map((s, i) => {
      const created = now - s.ageMin * 60 * 1e3;
      const started = created + 4e3;
      const finished = started + 3e3 + i * 400;
      const failed = s.status === "FAILED";
      return {
        id: uid("job"),
        name: s.name,
        type: s.type,
        description: "Seed job demonstrating historical activity.",
        priority: s.priority,
        status: s.status,
        createdAt: created,
        startedAt: started,
        finishedAt: finished,
        durationMs: finished - started,
        retryCount: failed ? 3 : 0,
        maxRetries: 3,
        failureReason: failed ? "SMTP gateway timeout" : void 0,
        statusHistory: [
          { status: "PENDING", at: created, note: "Job enqueued" },
          { status: "PROCESSING", at: started, note: "Picked up by worker" },
          {
            status: s.status,
            at: finished,
            note: failed ? "Max retries reached" : "Processed successfully",
          },
        ],
        retryHistory: failed
          ? [1, 2, 3].map((a) => ({
              attempt: a,
              at: started + a * 800,
              reason: "SMTP gateway timeout",
            }))
          : [],
        logs: failed
          ? [
              log(created, "INFO", "Job Received \u2014 enqueued into priority queue"),
              log(started, "INFO", `Processing Started \u2014 priority=${s.priority}`),
              log(started + 800, "WARN", "Retry Attempt 1 \u2014 SMTP gateway timeout"),
              log(started + 1600, "WARN", "Retry Attempt 2 \u2014 SMTP gateway timeout"),
              log(started + 2400, "WARN", "Retry Attempt 3 \u2014 SMTP gateway timeout"),
              log(finished, "ERROR", "Job Failed \u2014 max retries reached: SMTP gateway timeout"),
            ]
          : [
              log(created, "INFO", "Job Received \u2014 enqueued into priority queue"),
              log(started, "INFO", `Processing Started \u2014 priority=${s.priority}`),
              log(finished, "INFO", `Processing Completed in ${finished - started}ms`),
            ],
      };
    });
    this.state.scheduled = [
      this.mkSchedule("Daily Ops Digest", "REPORT_GENERATION", "DAILY", "HIGH"),
      this.mkSchedule("Weekly Backup Export", "FILE_PROCESSING", "WEEKLY", "MEDIUM"),
    ];
    this.persist();
  }
  mkSchedule(name, type, scheduleType, priority) {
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
      lastRunAt: now - 60 * 60 * 1e3,
      runCount: 3,
      executions: [now - 60 * 60 * 1e3, now - 2 * 60 * 60 * 1e3],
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
function pickFailure() {
  return FAILURES[Math.floor(Math.random() * FAILURES.length)];
}
function log(at, level, message) {
  return { at, level, message };
}
const engine = new TaskFlowEngine();
export { engine, nextRun };
