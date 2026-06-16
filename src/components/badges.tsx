import { cn } from "@/lib/utils";
import { JobStatus, Priority, JobType, JOB_TYPE_LABELS, PRIORITY_LABELS } from "@/lib/taskflow/types";
import { STATUS_STYLES, PRIORITY_STYLES } from "@/lib/taskflow/format";

export function StatusBadge({ status, className }: { status: JobStatus; className?: string }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        s.className,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot, status === "PROCESSING" && "animate-pulse")} />
      {s.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium", PRIORITY_STYLES[priority])}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function TypeBadge({ type }: { type: JobType }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
      {JOB_TYPE_LABELS[type]}
    </span>
  );
}
