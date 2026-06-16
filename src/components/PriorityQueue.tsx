import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { Priority, PRIORITY_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";

const ORDER: Priority[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

const TONE: Record<Priority, { bar: string; text: string; glow: string }> = {
  CRITICAL: { bar: "bg-destructive", text: "text-destructive", glow: "shadow-[0_0_22px_-2px_var(--destructive)]" },
  HIGH: { bar: "bg-warning", text: "text-warning", glow: "" },
  MEDIUM: { bar: "bg-info", text: "text-info", glow: "" },
  LOW: { bar: "bg-muted-foreground", text: "text-muted-foreground", glow: "" },
};

export function PriorityQueue() {
  const { jobs } = useEngineState();

  const counts = useMemo(() => {
    const c: Record<Priority, number> = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const j of jobs) if (j.status === "PENDING") c[j.priority]++;
    return c;
  }, [jobs]);

  const max = Math.max(1, ...ORDER.map((p) => counts[p]));
  const totalPending = ORDER.reduce((s, p) => s + counts[p], 0);

  // The highest-priority tier with waiting jobs is the one the worker pulls next.
  const nextTier = ORDER.find((p) => counts[p] > 0);

  return (
    <div className="space-y-3">
      {ORDER.map((p) => {
        const n = counts[p];
        const isNext = p === nextTier;
        return (
          <div
            key={p}
            className={cn(
              "rounded-lg border bg-secondary/30 p-3 transition-all",
              p === "CRITICAL" && n > 0 ? cn("border-destructive/50", TONE[p].glow) : "border-border",
            )}
          >
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <span className={cn("h-2.5 w-2.5 rounded-full", TONE[p].bar)} />
                {PRIORITY_LABELS[p]}
                {isNext && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary"
                  >
                    Next ↑
                  </motion.span>
                )}
              </span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={n}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={cn("font-mono text-sm font-bold tabular-nums", n > 0 ? TONE[p].text : "text-muted-foreground")}
                >
                  {n}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-card">
              <motion.div
                className={cn("h-full rounded-full", TONE[p].bar)}
                animate={{ width: `${(n / max) * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 28 }}
              />
            </div>
          </div>
        );
      })}
      <p className="pt-1 text-center text-[11px] text-muted-foreground">
        {totalPending === 0
          ? "Queue empty — worker idle"
          : `Worker pulls ${nextTier ? PRIORITY_LABELS[nextTier] : ""} first · ${totalPending} waiting`}
      </p>
    </div>
  );
}
