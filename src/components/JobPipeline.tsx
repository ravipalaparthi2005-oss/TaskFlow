import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Cpu, CheckCircle2, ArrowRight, XCircle } from "lucide-react";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { Job, PRIORITY_WEIGHT, JOB_TYPE_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";

const PRIORITY_ACCENT: Record<string, string> = {
  CRITICAL: "var(--destructive)",
  HIGH: "var(--warning)",
  MEDIUM: "var(--info)",
  LOW: "var(--muted-foreground)",
};

function MiniCard({ job, tone }: { job: Job; tone: "pending" | "processing" | "completed" | "failed" }) {
  return (
    <motion.div
      layout
      layoutId={job.id}
      initial={{ opacity: 0, y: -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={cn(
        "relative overflow-hidden rounded-lg border bg-card px-3 py-2 shadow-sm",
        tone === "processing" && "border-info",
        tone === "completed" && "border-success/40",
        tone === "failed" && "border-destructive/40",
        tone === "pending" && "border-border",
      )}
    >
      <div
        className="absolute left-0 top-0 h-full w-1"
        style={{ background: PRIORITY_ACCENT[job.priority] }}
      />
      <div className="flex items-center justify-between gap-2 pl-1.5">
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">{job.name}</div>
          <div className="truncate text-[10px] text-muted-foreground">{JOB_TYPE_LABELS[job.type]}</div>
        </div>
        <span
          className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white"
          style={{ background: PRIORITY_ACCENT[job.priority] }}
        >
          {job.priority}
        </span>
      </div>
      {tone === "processing" && (
        <motion.div
          className="absolute inset-0 -z-0"
          animate={{ opacity: [0.15, 0.4, 0.15] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          style={{ background: "var(--info)" }}
        />
      )}
    </motion.div>
  );
}

function Connector({ active }: { active: boolean }) {
  return (
    <div className="relative mx-1 hidden h-full min-h-[120px] w-10 items-center justify-center md:flex">
      <div className="h-0.5 w-full rounded bg-border" />
      <ArrowRight className="absolute h-4 w-4 text-muted-foreground" />
      {active && (
        <motion.div
          className="absolute h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_10px_2px_var(--primary)]"
          initial={{ left: 0, opacity: 0 }}
          animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

function Stage({
  title,
  icon,
  count,
  glow,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  count: number;
  glow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col rounded-xl border bg-secondary/30 p-3 transition-shadow",
        glow ? "border-info shadow-[0_0_24px_-4px_var(--info)]" : "border-border",
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          {icon}
          {title}
        </div>
        <span className="rounded-full bg-card px-2 py-0.5 text-xs font-bold text-muted-foreground">{count}</span>
      </div>
      <div className="flex min-h-[120px] flex-1 flex-col gap-2">{children}</div>
    </div>
  );
}

export function JobPipeline() {
  const { jobs } = useEngineState();

  const pending = useMemo(
    () =>
      jobs
        .filter((j) => j.status === "PENDING")
        .sort(
          (a, b) =>
            PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || a.createdAt - b.createdAt,
        )
        .slice(0, 6),
    [jobs],
  );
  const processing = useMemo(() => jobs.find((j) => j.status === "PROCESSING"), [jobs]);
  const recent = useMemo(
    () =>
      jobs
        .filter((j) => j.status === "COMPLETED" || j.status === "FAILED")
        .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))
        .slice(0, 5),
    [jobs],
  );

  return (
    <div className="flex flex-col items-stretch gap-2 md:flex-row">
      <Stage title="Pending Queue" icon={<Clock className="h-4 w-4 text-warning" />} count={jobs.filter((j) => j.status === "PENDING").length}>
        <AnimatePresence mode="popLayout">
          {pending.length === 0 ? (
            <EmptyHint key="empty-p" label="Queue is empty" />
          ) : (
            pending.map((j) => <MiniCard key={j.id} job={j} tone="pending" />)
          )}
        </AnimatePresence>
      </Stage>

      <Connector active={!!processing} />

      <Stage
        title="Worker Engine"
        icon={
          <motion.span
            animate={processing ? { rotate: 360 } : {}}
            transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
          >
            <Cpu className="h-4 w-4 text-info" />
          </motion.span>
        }
        count={processing ? 1 : 0}
        glow={!!processing}
      >
        <AnimatePresence mode="popLayout">
          {processing ? (
            <MiniCard key={processing.id} job={processing} tone="processing" />
          ) : (
            <EmptyHint key="empty-w" label="Worker idle" />
          )}
        </AnimatePresence>
        {processing && (
          <div className="mt-auto flex items-center gap-2 pt-2 text-[10px] text-info">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-info opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-info" />
            </span>
            Processing…
          </div>
        )}
      </Stage>

      <Connector active={!!processing} />

      <Stage title="Completed" icon={<CheckCircle2 className="h-4 w-4 text-success" />} count={jobs.filter((j) => j.status === "COMPLETED").length}>
        <AnimatePresence mode="popLayout">
          {recent.length === 0 ? (
            <EmptyHint key="empty-c" label="Nothing finished yet" />
          ) : (
            recent.map((j) => (
              <div key={j.id} className="relative">
                <MiniCard job={j} tone={j.status === "FAILED" ? "failed" : "completed"} />
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.1 }}
                  className="absolute -right-1 -top-1 rounded-full bg-card"
                >
                  {j.status === "FAILED" ? (
                    <XCircle className="h-4 w-4 text-destructive" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  )}
                </motion.span>
              </div>
            ))
          )}
        </AnimatePresence>
      </Stage>
    </div>
  );
}

function EmptyHint({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground"
    >
      {label}
    </motion.div>
  );
}
