import { JobStatus, Priority } from "./types";

export function fmtDuration(ms?: number): string {
  if (ms == null) return "—";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${Math.round(s % 60)}s`;
}

export function fmtTime(ts?: number): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fmtRelative(ts?: number): string {
  if (!ts) return "—";
  const diff = ts - Date.now();
  const abs = Math.abs(diff);
  const sign = diff >= 0 ? "in " : "";
  const suffix = diff >= 0 ? "" : " ago";
  const sec = Math.round(abs / 1000);
  if (sec < 60) return `${sign}${sec}s${suffix}`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${sign}${min}m${suffix}`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${sign}${hr}h${suffix}`;
  return `${sign}${Math.round(hr / 24)}d${suffix}`;
}

export const STATUS_STYLES: Record<JobStatus, { label: string; className: string; dot: string }> = {
  PENDING: { label: "Pending", className: "bg-warning/15 text-warning border-warning/30", dot: "bg-warning" },
  PROCESSING: { label: "Processing", className: "bg-info/15 text-info border-info/30", dot: "bg-info" },
  COMPLETED: { label: "Completed", className: "bg-success/15 text-success border-success/30", dot: "bg-success" },
  FAILED: { label: "Failed", className: "bg-destructive/15 text-destructive border-destructive/30", dot: "bg-destructive" },
};

export const PRIORITY_STYLES: Record<Priority, string> = {
  LOW: "bg-muted text-muted-foreground border-border",
  MEDIUM: "bg-info/10 text-info border-info/25",
  HIGH: "bg-warning/15 text-warning border-warning/30",
  CRITICAL: "bg-destructive/15 text-destructive border-destructive/30",
};
