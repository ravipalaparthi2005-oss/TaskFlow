import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useEngineState } from "@/lib/taskflow/useEngine";
import { PRIORITY_LABELS } from "@/lib/taskflow/types";
import { cn } from "@/lib/utils";
const ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
const TONE = {
  CRITICAL: {
    bar: "bg-destructive",
    text: "text-destructive",
    glow: "shadow-[0_0_22px_-2px_var(--destructive)]",
  },
  HIGH: { bar: "bg-warning", text: "text-warning", glow: "" },
  MEDIUM: { bar: "bg-info", text: "text-info", glow: "" },
  LOW: { bar: "bg-muted-foreground", text: "text-muted-foreground", glow: "" },
};
function PriorityQueue() {
  const { jobs } = useEngineState();
  const counts = useMemo(() => {
    const c = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const j of jobs) if (j.status === "PENDING") c[j.priority]++;
    return c;
  }, [jobs]);
  const max = Math.max(1, ...ORDER.map((p) => counts[p]));
  const totalPending = ORDER.reduce((s, p) => s + counts[p], 0);
  const nextTier = ORDER.find((p) => counts[p] > 0);
  return /* @__PURE__ */ jsxs("div", {
    className: "space-y-3",
    children: [
      ORDER.map((p) => {
        const n = counts[p];
        const isNext = p === nextTier;
        return /* @__PURE__ */ jsxs(
          "div",
          {
            className: cn(
              "rounded-lg border bg-secondary/30 p-3 transition-all",
              p === "CRITICAL" && n > 0
                ? cn("border-destructive/50", TONE[p].glow)
                : "border-border",
            ),
            children: [
              /* @__PURE__ */ jsxs("div", {
                className: "mb-1.5 flex items-center justify-between",
                children: [
                  /* @__PURE__ */ jsxs("span", {
                    className: "flex items-center gap-2 text-sm font-semibold text-foreground",
                    children: [
                      /* @__PURE__ */ jsx("span", {
                        className: cn("h-2.5 w-2.5 rounded-full", TONE[p].bar),
                      }),
                      PRIORITY_LABELS[p],
                      isNext &&
                        /* @__PURE__ */ jsx(motion.span, {
                          initial: { opacity: 0, scale: 0.8 },
                          animate: { opacity: 1, scale: 1 },
                          className:
                            "rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary",
                          children: "Next \u2191",
                        }),
                    ],
                  }),
                  /* @__PURE__ */ jsx(AnimatePresence, {
                    mode: "popLayout",
                    children: /* @__PURE__ */ jsx(
                      motion.span,
                      {
                        initial: { y: -8, opacity: 0 },
                        animate: { y: 0, opacity: 1 },
                        exit: { y: 8, opacity: 0 },
                        transition: { type: "spring", stiffness: 500, damping: 30 },
                        className: cn(
                          "font-mono text-sm font-bold tabular-nums",
                          n > 0 ? TONE[p].text : "text-muted-foreground",
                        ),
                        children: n,
                      },
                      n,
                    ),
                  }),
                ],
              }),
              /* @__PURE__ */ jsx("div", {
                className: "h-2 overflow-hidden rounded-full bg-card",
                children: /* @__PURE__ */ jsx(motion.div, {
                  className: cn("h-full rounded-full", TONE[p].bar),
                  animate: { width: `${(n / max) * 100}%` },
                  transition: { type: "spring", stiffness: 200, damping: 28 },
                }),
              }),
            ],
          },
          p,
        );
      }),
      /* @__PURE__ */ jsx("p", {
        className: "pt-1 text-center text-[11px] text-muted-foreground",
        children:
          totalPending === 0
            ? "Queue empty \u2014 worker idle"
            : `Worker pulls ${nextTier ? PRIORITY_LABELS[nextTier] : ""} first \xB7 ${totalPending} waiting`,
      }),
    ],
  });
}
export { PriorityQueue };
