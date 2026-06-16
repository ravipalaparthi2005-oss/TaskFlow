import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Server, ListOrdered, Cpu, Database, Zap } from "lucide-react";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { engine } from "@/lib/taskflow/engine";
import { cn } from "@/lib/utils";

interface Layer {
  key: string;
  label: string;
  sub: string;
  icon: typeof Monitor;
}

const LAYERS: Layer[] = [
  { key: "ui", label: "React UI", sub: "User submits a job", icon: Monitor },
  { key: "api", label: "Spring Boot API", sub: "REST controller validates request", icon: Server },
  { key: "queue", label: "Job Queue", sub: "Enqueued by priority", icon: ListOrdered },
  { key: "worker", label: "Worker Engine", sub: "Polling consumer processes job", icon: Cpu },
  { key: "db", label: "PostgreSQL", sub: "State persisted & updated", icon: Database },
];

const STEP_MS = 650;

export function SystemArchitecture() {
  const { jobs } = useEngineState();
  const [step, setStep] = useState<number>(-1); // -1 idle, 0..LAYERS.length-1 active node
  const prevCount = useRef<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const run = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStep(0);
    LAYERS.forEach((_, i) => {
      timers.current.push(setTimeout(() => setStep(i), i * STEP_MS));
    });
    timers.current.push(
      setTimeout(() => setStep(-1), LAYERS.length * STEP_MS + 900),
    );
  };

  // Auto-trigger the flow whenever a new job enters the system.
  useEffect(() => {
    if (prevCount.current !== null && jobs.length > prevCount.current) run();
    prevCount.current = jobs.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs.length]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = step >= 0;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Watch a request travel through every layer of the stack.
        </p>
        <button
          onClick={() =>
            engine.submitJob({
              name: "Demo Request",
              type: "REPORT_GENERATION",
              description: "Triggered from the architecture visualizer.",
              priority: "HIGH",
            })
          }
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Zap className="h-4 w-4" /> Simulate Request
        </button>
      </div>

      <div className="mx-auto flex max-w-md flex-col items-stretch">
        {LAYERS.map((layer, i) => {
          const lit = running && i <= step;
          const isActive = running && i === step;
          const Icon = layer.icon;
          const isDb = layer.key === "db";
          return (
            <div key={layer.key}>
              <motion.div
                className={cn(
                  "relative flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors duration-300",
                  lit ? "border-primary" : "border-border",
                  isActive && "z-10",
                )}
                animate={
                  isActive
                    ? { scale: [1, 1.03, 1], boxShadow: ["0 0 0 var(--primary)", "0 0 26px -4px var(--primary)", "0 0 0 var(--primary)"] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.6 }}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-300",
                    lit ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className={cn("text-sm font-semibold", lit ? "text-foreground" : "text-muted-foreground")}>
                    {layer.label}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">{layer.sub}</div>
                </div>

                {/* DB update flash */}
                {isDb && isActive && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="ml-auto rounded-md bg-success/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-success"
                  >
                    Row updated
                  </motion.span>
                )}
              </motion.div>

              {/* Connector + traveling packet */}
              {i < LAYERS.length - 1 && (
                <div className="relative mx-auto h-6 w-0.5 bg-border">
                  <AnimatePresence>
                    {running && i === step && (
                      <motion.span
                        key={`packet-${i}-${step}`}
                        className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_12px_3px_var(--primary)]"
                        initial={{ top: "-4px", opacity: 0 }}
                        animate={{ top: "calc(100% - 6px)", opacity: [0, 1, 1, 0] }}
                        transition={{ duration: STEP_MS / 1000, ease: "easeInOut" }}
                      />
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
