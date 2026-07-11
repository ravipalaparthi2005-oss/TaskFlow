import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Cpu, CircleCheck as CheckCircle2, ArrowRight, Circle as XCircle } from "lucide-react";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { PRIORITY_WEIGHT, JOB_TYPE_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";
const PRIORITY_ACCENT = {
  CRITICAL: "var(--destructive)",
  HIGH: "var(--warning)",
  MEDIUM: "var(--info)",
  LOW: "var(--muted-foreground)",
};
function MiniCard({ job, tone }) {
  return /* @__PURE__ */ jsxs(motion.div, {
    layout: true,
    layoutId: job.id,
    initial: { opacity: 0, y: -8, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
    transition: { type: "spring", stiffness: 380, damping: 30 },
    className: cn(
      "relative overflow-hidden rounded-lg border bg-card px-3 py-2 shadow-sm",
      tone === "processing" && "border-info",
      tone === "completed" && "border-success/40",
      tone === "failed" && "border-destructive/40",
      tone === "pending" && "border-border",
    ),
    children: [
      /* @__PURE__ */ jsx("div", {
        className: "absolute left-0 top-0 h-full w-1",
        style: { background: PRIORITY_ACCENT[job.priority] },
      }),
      /* @__PURE__ */ jsxs("div", {
        className: "flex items-center justify-between gap-2 pl-1.5",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "min-w-0",
            children: [
              /* @__PURE__ */ jsx("div", {
                className: "truncate text-xs font-semibold text-foreground",
                children: job.name,
              }),
              /* @__PURE__ */ jsx("div", {
                className: "truncate text-[10px] text-muted-foreground",
                children: JOB_TYPE_LABELS[job.type],
              }),
            ],
          }),
          /* @__PURE__ */ jsx("span", {
            className:
              "shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white",
            style: { background: PRIORITY_ACCENT[job.priority] },
            children: job.priority,
          }),
        ],
      }),
      tone === "processing" &&
        /* @__PURE__ */ jsx(motion.div, {
          className: "absolute inset-0 -z-0",
          animate: { opacity: [0.15, 0.4, 0.15] },
          transition: { duration: 1.4, repeat: Infinity },
          style: { background: "var(--info)" },
        }),
    ],
  });
}
function Connector({ active }) {
  return /* @__PURE__ */ jsxs("div", {
    className: "relative mx-1 hidden h-full min-h-[120px] w-10 items-center justify-center md:flex",
    children: [
      /* @__PURE__ */ jsx("div", { className: "h-0.5 w-full rounded bg-border" }),
      /* @__PURE__ */ jsx(ArrowRight, { className: "absolute h-4 w-4 text-muted-foreground" }),
      active &&
        /* @__PURE__ */ jsx(motion.div, {
          className:
            "absolute h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_10px_2px_var(--primary)]",
          initial: { left: 0, opacity: 0 },
          animate: { left: ["0%", "100%"], opacity: [0, 1, 1, 0] },
          transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
        }),
    ],
  });
}
function Stage({ title, icon, count, glow, children }) {
  return /* @__PURE__ */ jsxs("div", {
    className: cn(
      "flex flex-1 flex-col rounded-xl border bg-secondary/30 p-3 transition-shadow",
      glow ? "border-info shadow-[0_0_24px_-4px_var(--info)]" : "border-border",
    ),
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "mb-3 flex items-center justify-between",
        children: [
          /* @__PURE__ */ jsxs("div", {
            className: "flex items-center gap-2 text-sm font-semibold text-foreground",
            children: [icon, title],
          }),
          /* @__PURE__ */ jsx("span", {
            className: "rounded-full bg-card px-2 py-0.5 text-xs font-bold text-muted-foreground",
            children: count,
          }),
        ],
      }),
      /* @__PURE__ */ jsx("div", {
        className: "flex min-h-[120px] flex-1 flex-col gap-2",
        children,
      }),
    ],
  });
}
function JobPipeline() {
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
  return /* @__PURE__ */ jsxs("div", {
    className: "flex flex-col items-stretch gap-2 md:flex-row",
    children: [
      /* @__PURE__ */ jsx(Stage, {
        title: "Pending Queue",
        icon: /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4 text-warning" }),
        count: jobs.filter((j) => j.status === "PENDING").length,
        children: /* @__PURE__ */ jsx(AnimatePresence, {
          mode: "popLayout",
          children:
            pending.length === 0
              ? /* @__PURE__ */ jsx(EmptyHint, { label: "Queue is empty" }, "empty-p")
              : pending.map((j) =>
                  /* @__PURE__ */ jsx(MiniCard, { job: j, tone: "pending" }, j.id),
                ),
        }),
      }),
      /* @__PURE__ */ jsx(Connector, { active: !!processing }),
      /* @__PURE__ */ jsxs(Stage, {
        title: "Worker Engine",
        icon: /* @__PURE__ */ jsx(motion.span, {
          animate: processing ? { rotate: 360 } : {},
          transition: { duration: 2.4, repeat: Infinity, ease: "linear" },
          children: /* @__PURE__ */ jsx(Cpu, { className: "h-4 w-4 text-info" }),
        }),
        count: processing ? 1 : 0,
        glow: !!processing,
        children: [
          /* @__PURE__ */ jsx(AnimatePresence, {
            mode: "popLayout",
            children: processing
              ? /* @__PURE__ */ jsx(
                  MiniCard,
                  { job: processing, tone: "processing" },
                  processing.id,
                )
              : /* @__PURE__ */ jsx(EmptyHint, { label: "Worker idle" }, "empty-w"),
          }),
          processing &&
            /* @__PURE__ */ jsxs("div", {
              className: "mt-auto flex items-center gap-2 pt-2 text-[10px] text-info",
              children: [
                /* @__PURE__ */ jsxs("span", {
                  className: "relative flex h-2 w-2",
                  children: [
                    /* @__PURE__ */ jsx("span", {
                      className:
                        "absolute inline-flex h-full w-full animate-ping rounded-full bg-info opacity-75",
                    }),
                    /* @__PURE__ */ jsx("span", {
                      className: "relative inline-flex h-2 w-2 rounded-full bg-info",
                    }),
                  ],
                }),
                "Processing\u2026",
              ],
            }),
        ],
      }),
      /* @__PURE__ */ jsx(Connector, { active: !!processing }),
      /* @__PURE__ */ jsx(Stage, {
        title: "Completed",
        icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4 text-success" }),
        count: jobs.filter((j) => j.status === "COMPLETED").length,
        children: /* @__PURE__ */ jsx(AnimatePresence, {
          mode: "popLayout",
          children:
            recent.length === 0
              ? /* @__PURE__ */ jsx(EmptyHint, { label: "Nothing finished yet" }, "empty-c")
              : recent.map((j) =>
                  /* @__PURE__ */ jsxs(
                    "div",
                    {
                      className: "relative",
                      children: [
                        /* @__PURE__ */ jsx(MiniCard, {
                          job: j,
                          tone: j.status === "FAILED" ? "failed" : "completed",
                        }),
                        /* @__PURE__ */ jsx(motion.span, {
                          initial: { scale: 0, opacity: 0 },
                          animate: { scale: 1, opacity: 1 },
                          transition: { type: "spring", stiffness: 500, damping: 18, delay: 0.1 },
                          className: "absolute -right-1 -top-1 rounded-full bg-card",
                          children:
                            j.status === "FAILED"
                              ? /* @__PURE__ */ jsx(XCircle, {
                                  className: "h-4 w-4 text-destructive",
                                })
                              : /* @__PURE__ */ jsx(CheckCircle2, {
                                  className: "h-4 w-4 text-success",
                                }),
                        }),
                      ],
                    },
                    j.id,
                  ),
                ),
        }),
      }),
    ],
  });
}
function EmptyHint({ label }) {
  return /* @__PURE__ */ jsx(motion.div, {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    className:
      "flex flex-1 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground",
    children: label,
  });
}
export { JobPipeline };
