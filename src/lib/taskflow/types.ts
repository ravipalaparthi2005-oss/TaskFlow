// TaskFlow Engine — domain types (shared shape with the Spring Boot backend DTOs)

export type JobType = "REPORT_GENERATION" | "FILE_PROCESSING" | "EMAIL_PROCESSING";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type JobStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type ScheduleType = "RUN_ONCE" | "DAILY" | "WEEKLY";

export interface StatusEvent {
  status: JobStatus;
  at: number;
  note?: string;
}

export interface RetryRecord {
  attempt: number;
  at: number;
  reason: string;
}

export type LogLevel = "INFO" | "WARN" | "ERROR";

export interface WorkerLog {
  at: number;
  level: LogLevel;
  message: string;
}

export interface Job {
  id: string;
  name: string;
  type: JobType;
  description: string;
  priority: Priority;
  status: JobStatus;
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
  durationMs?: number;
  retryCount: number;
  maxRetries: number;
  failureReason?: string;
  statusHistory: StatusEvent[];
  retryHistory: RetryRecord[];
  logs: WorkerLog[];
  scheduledJobId?: string;
}

export interface ScheduledJob {
  id: string;
  name: string;
  type: JobType;
  description: string;
  priority: Priority;
  scheduleType: ScheduleType;
  enabled: boolean;
  createdAt: number;
  nextRunAt: number;
  lastRunAt?: number;
  runCount: number;
  executions: number[]; // timestamps of dispatched runs
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  REPORT_GENERATION: "Report Generation",
  FILE_PROCESSING: "File Processing",
  EMAIL_PROCESSING: "Email Processing",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export const SCHEDULE_LABELS: Record<ScheduleType, string> = {
  RUN_ONCE: "Run Once",
  DAILY: "Daily",
  WEEKLY: "Weekly",
};
