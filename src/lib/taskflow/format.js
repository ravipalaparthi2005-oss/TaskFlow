function fmtDuration(ms) {
  if (ms == null) return "\u2014";
  if (ms < 1e3) return `${Math.round(ms)}ms`;
  const s = ms / 1e3;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${Math.round(s % 60)}s`;
}
function fmtTime(ts) {
  if (!ts) return "\u2014";
  return new Date(ts).toLocaleString(void 0, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function fmtRelative(ts) {
  if (!ts) return "\u2014";
  const diff = ts - Date.now();
  const abs = Math.abs(diff);
  const sign = diff >= 0 ? "in " : "";
  const suffix = diff >= 0 ? "" : " ago";
  const sec = Math.round(abs / 1e3);
  if (sec < 60) return `${sign}${sec}s${suffix}`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${sign}${min}m${suffix}`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${sign}${hr}h${suffix}`;
  return `${sign}${Math.round(hr / 24)}d${suffix}`;
}
const STATUS_STYLES = {
  PENDING: {
    label: "Pending",
    className: "bg-warning/15 text-warning border-warning/30",
    dot: "bg-warning",
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-info/15 text-info border-info/30",
    dot: "bg-info",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-success/15 text-success border-success/30",
    dot: "bg-success",
  },
  FAILED: {
    label: "Failed",
    className: "bg-destructive/15 text-destructive border-destructive/30",
    dot: "bg-destructive",
  },
};
const PRIORITY_STYLES = {
  LOW: "bg-muted text-muted-foreground border-border",
  MEDIUM: "bg-info/10 text-info border-info/25",
  HIGH: "bg-warning/15 text-warning border-warning/30",
  CRITICAL: "bg-destructive/15 text-destructive border-destructive/30",
};
export { PRIORITY_STYLES, STATUS_STYLES, fmtDuration, fmtRelative, fmtTime };
