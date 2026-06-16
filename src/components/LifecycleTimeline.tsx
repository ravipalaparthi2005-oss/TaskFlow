import { motion } from "framer-motion";
import { Check, X, RotateCcw } from "lucide-react";
import { Job, JobStatus } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";

type Stage = "PENDING" | "PROCESSING" | "DONE";
const STAGES: { key: Stage; label: string }[] = [
  { key: "PENDING", label: "Pending" },
  { key: "PROCESSING", label: "Processing" },
  { key: "DONE", label: "Completed" },
];

function stageIndex(status: JobStatus): number {
  switch (status) {
    case "PENDING":
      return 0;
    case "PROCESSING":
      return 1;
    case "COMPLETED":
    case "FAILED":
      return 2;
  }
}

export function LifecycleTimeline({ job }: { job: Job }) {
  const active = stageIndex(job.status);
  const failed = job.status === "FAILED";
  const completed = job.status === "COMPLETED";
  const lastLabel = failed ? "Failed" : "Completed";

  return (
    <div className="px-2 py-6">
      <div className="relative flex items-center justify-between">
        {/* Connector track */}
        <div className="absolute left-5 right-5 top-5 h-0.5 -translate-y-1/2 bg-border" />
        <motion.div
          className={cn("absolute left-5 top-5 h-0.5 -translate-y-1/2", failed ? "bg-destructive" : "bg-success")}
          initial={{ width: 0 }}
          animate={{ width: `calc(${(active / (STAGES.length - 1)) * 100}% - ${active === 0 ? 0 : 0}px)` }}
          transition={{ type: "spring", stiffness: 120, damping: 24 }}
          style={{ maxWidth: "calc(100% - 2.5rem)" }}
        />

        {STAGES.map((s, i) => {
          const reached = i <= active;
          const isActive = i === active && job.status === "PROCESSING";
          const isFinal = i === 2;
          return (
            <div key={s.key} className="relative z-10 flex flex-col items-center gap-2">
              <motion.div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2 bg-card",
                  reached
                    ? isFinal && failed
                      ? "border-destructive text-destructive"
                      : isFinal && completed
                        ? "border-success text-success"
                        : "border-info text-info"
                    : "border-border text-muted-foreground",
                )}
                animate={
                  isActive
                    ? { scale: [1, 1.15, 1], boxShadow: ["0 0 0px var(--info)", "0 0 16px var(--info)", "0 0 0px var(--info)"] }
                    : {}
                }
                transition={isActive ? { duration: 1.4, repeat: Infinity } : {}}
              >
                {isFinal && completed ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }}>
                    <Check className="h-5 w-5" />
                  </motion.span>
                ) : isFinal && failed ? (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }}>
                    <X className="h-5 w-5" />
                  </motion.span>
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full bg-current" />
                )}
              </motion.div>
              <span className={cn("text-xs font-medium", reached ? "text-foreground" : "text-muted-foreground")}>
                {isFinal ? lastLabel : s.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Retry branch */}
      {job.retryCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-warning/40 bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning"
        >
          <motion.span animate={{ rotate: -360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <RotateCcw className="h-3.5 w-3.5" />
          </motion.span>
          Fault tolerance: {job.retryCount} retr{job.retryCount === 1 ? "y" : "ies"} of {job.maxRetries}
        </motion.div>
      )}
    </div>
  );
}
