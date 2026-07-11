import { jsx, jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { Check, X, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
const STAGES = [
  { key: "PENDING", label: "Pending" },
  { key: "PROCESSING", label: "Processing" },
  { key: "DONE", label: "Completed" },
];
function stageIndex(status) {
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
function LifecycleTimeline({ job }) {
  const active = stageIndex(job.status);
  const failed = job.status === "FAILED";
  const completed = job.status === "COMPLETED";
  const lastLabel = failed ? "Failed" : "Completed";
  return /* @__PURE__ */ jsxs("div", {
    className: "px-2 py-6",
    children: [
      /* @__PURE__ */ jsxs("div", {
        className: "relative flex items-center justify-between",
        children: [
          /* @__PURE__ */ jsx("div", {
            className: "absolute left-5 right-5 top-5 h-0.5 -translate-y-1/2 bg-border",
          }),
          /* @__PURE__ */ jsx(motion.div, {
            className: cn(
              "absolute left-5 top-5 h-0.5 -translate-y-1/2",
              failed ? "bg-destructive" : "bg-success",
            ),
            initial: { width: 0 },
            animate: {
              width: `calc(${(active / (STAGES.length - 1)) * 100}% - ${active === 0 ? 0 : 0}px)`,
            },
            transition: { type: "spring", stiffness: 120, damping: 24 },
            style: { maxWidth: "calc(100% - 2.5rem)" },
          }),
          STAGES.map((s, i) => {
            const reached = i <= active;
            const isActive = i === active && job.status === "PROCESSING";
            const isFinal = i === 2;
            return /* @__PURE__ */ jsxs(
              "div",
              {
                className: "relative z-10 flex flex-col items-center gap-2",
                children: [
                  /* @__PURE__ */ jsx(motion.div, {
                    className: cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border-2 bg-card",
                      reached
                        ? isFinal && failed
                          ? "border-destructive text-destructive"
                          : isFinal && completed
                            ? "border-success text-success"
                            : "border-info text-info"
                        : "border-border text-muted-foreground",
                    ),
                    animate: isActive
                      ? {
                          scale: [1, 1.15, 1],
                          boxShadow: [
                            "0 0 0px var(--info)",
                            "0 0 16px var(--info)",
                            "0 0 0px var(--info)",
                          ],
                        }
                      : {},
                    transition: isActive ? { duration: 1.4, repeat: Infinity } : {},
                    children:
                      isFinal && completed
                        ? /* @__PURE__ */ jsx(motion.span, {
                            initial: { scale: 0 },
                            animate: { scale: 1 },
                            transition: { type: "spring", stiffness: 500, damping: 16 },
                            children: /* @__PURE__ */ jsx(Check, { className: "h-5 w-5" }),
                          })
                        : isFinal && failed
                          ? /* @__PURE__ */ jsx(motion.span, {
                              initial: { scale: 0 },
                              animate: { scale: 1 },
                              transition: { type: "spring", stiffness: 500, damping: 16 },
                              children: /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }),
                            })
                          : /* @__PURE__ */ jsx("span", {
                              className: "h-2.5 w-2.5 rounded-full bg-current",
                            }),
                  }),
                  /* @__PURE__ */ jsx("span", {
                    className: cn(
                      "text-xs font-medium",
                      reached ? "text-foreground" : "text-muted-foreground",
                    ),
                    children: isFinal ? lastLabel : s.label,
                  }),
                ],
              },
              s.key,
            );
          }),
        ],
      }),
      job.retryCount > 0 &&
        /* @__PURE__ */ jsxs(motion.div, {
          initial: { opacity: 0, y: -6 },
          animate: { opacity: 1, y: 0 },
          className:
            "mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-warning/40 bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning",
          children: [
            /* @__PURE__ */ jsx(motion.span, {
              animate: { rotate: -360 },
              transition: { duration: 2, repeat: Infinity, ease: "linear" },
              children: /* @__PURE__ */ jsx(RotateCcw, { className: "h-3.5 w-3.5" }),
            }),
            "Fault tolerance: ",
            job.retryCount,
            " retr",
            job.retryCount === 1 ? "y" : "ies",
            " of ",
            job.maxRetries,
          ],
        }),
    ],
  });
}
export { LifecycleTimeline };
