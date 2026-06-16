import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio } from "lucide-react";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { LogLevel } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";

interface FeedEvent {
  id: string;
  jobName: string;
  at: number;
  level: LogLevel;
  message: string;
}

const LEVEL_COLOR: Record<LogLevel, string> = {
  INFO: "text-info",
  WARN: "text-warning",
  ERROR: "text-destructive",
};
const LEVEL_DOT: Record<LogLevel, string> = {
  INFO: "bg-info",
  WARN: "bg-warning",
  ERROR: "bg-destructive",
};

function clock(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function OpsFeed({ limit = 12 }: { limit?: number }) {
  const { jobs } = useEngineState();

  const events = useMemo<FeedEvent[]>(() => {
    const all: FeedEvent[] = [];
    for (const j of jobs) {
      for (let i = 0; i < j.logs.length; i++) {
        const l = j.logs[i];
        all.push({
          id: `${j.id}-${i}-${l.at}`,
          jobName: j.name,
          at: l.at,
          level: l.level,
          message: l.message,
        });
      }
    }
    return all.sort((a, b) => b.at - a.at).slice(0, limit);
  }, [jobs, limit]);

  return (
    <div className="rounded-lg border border-border bg-[#0b1020] p-3 font-mono text-xs">
      <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        <Radio className="h-3.5 w-3.5" /> Live Operations Feed
      </div>
      <div className="flex max-h-72 flex-col gap-1 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {events.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">Waiting for events…</div>
          ) : (
            events.map((e) => (
              <motion.div
                key={e.id}
                layout
                initial={{ opacity: 0, x: -16, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                <span className="text-slate-500">{clock(e.at)}</span>
                <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", LEVEL_DOT[e.level])} />
                <span className={cn("font-semibold", LEVEL_COLOR[e.level])}>[{e.level}]</span>
                <span className="truncate text-slate-300">
                  <span className="text-slate-400">{e.jobName}</span> — {e.message}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
